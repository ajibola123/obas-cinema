from flask import Flask, render_template, request, redirect, url_for, jsonify, session, flash
from flask_sqlalchemy import SQLAlchemy
from werkzeug.utils import secure_filename
from datetime import datetime
import os

app = Flask(__name__)
app.secret_key = 'obas-cinema-secret-key-change-in-production-2024'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.db'
app.config['UPLOAD_FOLDER'] = 'static/uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

db = SQLAlchemy(app)


# ─── DATABASE MODELS ───────────────────────────────────────────
class Portfolio(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    category = db.Column(db.String(100))
    thumbnail_url = db.Column(db.String(500))
    video_url = db.Column(db.String(500))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Contact(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100))
    phone = db.Column(db.String(20))
    event_type = db.Column(db.String(100))
    event_date = db.Column(db.String(50))
    message = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_read = db.Column(db.Boolean, default=False)


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


# ─── MAIN PAGE ROUTE ──────────────────────────────────────────
@app.route('/')
def index():
    portfolios = Portfolio.query.order_by(Portfolio.created_at.desc()).all()
    return render_template('index.html', portfolios=portfolios)


@app.route('/api/portfolios')
def get_portfolios():
    category = request.args.get('category', 'all')
    if category == 'all':
        portfolios = Portfolio.query.order_by(Portfolio.created_at.desc()).all()
    else:
        portfolios = Portfolio.query.filter_by(category=category).order_by(Portfolio.created_at.desc()).all()
    result = []
    for p in portfolios:
        result.append({
            'id': p.id,
            'title': p.title,
            'description': p.description,
            'category': p.category,
            'thumbnail_url': p.thumbnail_url,
            'video_url': p.video_url,
        })
    return jsonify(result)


# ─── CONTACT FORM ROUTE ───────────────────────────────────────
@app.route('/contact', methods=['POST'])
def contact():
    name = request.form.get('name', '').strip()
    email = request.form.get('email', '').strip()
    phone = request.form.get('phone', '').strip()
    event_type = request.form.get('event_type', '').strip()
    event_date = request.form.get('event_date', '').strip()
    message = request.form.get('message', '').strip()

    if not name or not message:
        return jsonify({'success': False, 'message': 'Name and message are required.'}), 400

    contact_entry = Contact(
        name=name, email=email, phone=phone,
        event_type=event_type, event_date=event_date, message=message
    )
    db.session.add(contact_entry)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Your booking request has been sent! We will get back to you shortly. 🎬'
    })


# ─── ADMIN ROUTES ─────────────────────────────────────────────
ADMIN_PASSWORD = 'obas2024'


@app.route('/admin')
def admin():
    if 'logged_in' not in session:
        return render_template('admin.html', logged_in=False)

    portfolios = Portfolio.query.order_by(Portfolio.created_at.desc()).all()
    contacts = Contact.query.order_by(Contact.created_at.desc()).all()
    unread_count = Contact.query.filter_by(is_read=False).count()

    return render_template('admin.html', logged_in=True,
                           portfolios=portfolios, contacts=contacts,
                           unread_count=unread_count)


@app.route('/admin/login', methods=['POST'])
def admin_login():
    password = request.form.get('password', '')
    if password == ADMIN_PASSWORD:
        session['logged_in'] = True
        return redirect(url_for('admin'))
    else:
        flash('Incorrect password. Try again.')
        return redirect(url_for('admin'))


@app.route('/admin/logout')
def admin_logout():
    session.pop('logged_in', None)
    return redirect(url_for('admin'))


@app.route('/admin/add-portfolio', methods=['POST'])
def add_portfolio():
    if 'logged_in' not in session:
        return redirect(url_for('admin'))

    title = request.form.get('title', '').strip()
    description = request.form.get('description', '').strip()
    category = request.form.get('category', '').strip()
    video_url = request.form.get('video_url', '').strip()
    thumbnail_url = request.form.get('thumbnail_url', '').strip()

    if not title:
        flash('Title is required.')
        return redirect(url_for('admin'))

    # Handle file upload
    if 'thumbnail_file' in request.files:
        file = request.files['thumbnail_file']
        if file and file.filename != '' and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
            filename = f"{timestamp}_{filename}"
            file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
            thumbnail_url = f"/static/uploads/{filename}"

    if not thumbnail_url:
        flash('Please provide a thumbnail image URL or upload a file.')
        return redirect(url_for('admin'))

    portfolio = Portfolio(
        title=title, description=description, category=category,
        thumbnail_url=thumbnail_url, video_url=video_url
    )
    db.session.add(portfolio)
    db.session.commit()
    flash('Portfolio item added successfully! ✅')
    return redirect(url_for('admin'))


@app.route('/admin/delete-portfolio/<int:pid>', methods=['POST'])
def delete_portfolio(pid):
    if 'logged_in' not in session:
        return redirect(url_for('admin'))

    portfolio = Portfolio.query.get_or_404(pid)

    if portfolio.thumbnail_url and '/static/uploads/' in portfolio.thumbnail_url:
        filename = portfolio.thumbnail_url.split('/static/uploads/')[-1]
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        if os.path.exists(filepath):
            os.remove(filepath)

    db.session.delete(portfolio)
    db.session.commit()
    flash('Portfolio item deleted. 🗑️')
    return redirect(url_for('admin'))


@app.route('/admin/delete-contact/<int:cid>', methods=['POST'])
def delete_contact(cid):
    if 'logged_in' not in session:
        return redirect(url_for('admin'))

    contact_entry = Contact.query.get_or_404(cid)
    db.session.delete(contact_entry)
    db.session.commit()
    flash('Message deleted.')
    return redirect(url_for('admin'))


@app.route('/admin/mark-read/<int:cid>', methods=['POST'])
def mark_read(cid):
    if 'logged_in' not in session:
        return redirect(url_for('admin'))

    contact_entry = Contact.query.get_or_404(cid)
    contact_entry.is_read = True
    db.session.commit()
    return redirect(url_for('admin'))


# ─── INITIALIZE DATABASE WITH SAMPLE DATA ─────────────────────
def init_sample_data():
    if Portfolio.query.count() == 0:
        samples = [
            Portfolio(
                title='Lagos Wedding — Tunde & Bimpe',
                description='A beautiful coverage of a traditional Lagos wedding ceremony at The Event Centre, Ikeja. Full highlights and cinematic edit.',
                category='Wedding',
                thumbnail_url='https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80',
                video_url='#'
            ),
            Portfolio(
                title='Afrobeats Music Video — "Sunshine"',
                description='Directed and edited this vibrant Afrobeats music video shot across Lagos streets and beaches.',
                category='Music Video',
                thumbnail_url='https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=80',
                video_url='#'
            ),
            Portfolio(
                title='Corporate Documentary — TechHub Lagos',
                description='A mini-documentary showcasing the rise of the TechHub Lagos startup ecosystem. Client: TechHub Africa.',
                category='Documentary',
                thumbnail_url='https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=600&q=80',
                video_url='#'
            ),
            Portfolio(
                title='Birthday Celebration — Funke Turns 30',
                description='Captured the amazing moments at Funke\'s surprise 30th birthday party in Abuja. Full coverage.',
                category='Birthday',
                thumbnail_url='https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&q=80',
                video_url='#'
            ),
            Portfolio(
                title='Short Film — "Street Dreams"',
                description='A compelling short film about a young hustler navigating life in the streets of Lagos. Official selection at LIFS 2024.',
                category='Short Film',
                thumbnail_url='https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600&q=80',
                video_url='#'
            ),
            Portfolio(
                title='White Wedding — Ade & Sarah',
                description='Elegant white wedding coverage at The Harbour, Victoria Island, Lagos. Cinematic highlights delivered in 48 hours.',
                category='Wedding',
                thumbnail_url='https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=600&q=80',
                video_url='#'
            ),
        ]
        db.session.add_all(samples)
        db.session.commit()


# ─── APP STARTUP ──────────────────────────────────────────────
with app.app_context():
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    db.create_all()
    init_sample_data()

if __name__ == '__main__':
    app.run(debug=True, port=5000)