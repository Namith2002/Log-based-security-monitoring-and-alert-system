# 🚀 QUICK START - 5 Minute Setup

## For Impatient Users - Get Running in 5 Minutes!

### Prerequisites (Already have these?)
- ✅ Python 3.8+
- ✅ Node.js 14+
- ✅ Any text editor

### Start Backend (Terminal 1)

```bash
cd backend
python -m venv venv
venv\Scripts\activate              # Windows
# source venv/bin/activate         # macOS/Linux

pip install -r requirements.txt
cp .env.example .env               # Windows: copy .env.example .env
python init_db.py
python run.py
```

✅ Backend ready at: `http://localhost:8000`

### Start Frontend (Terminal 2)

```bash
cd frontend
npm install
npm start
```

✅ Frontend ready at: `http://localhost:3000`

### Test It

1. Go to http://localhost:3000
2. Click "Upload"
3. Drag `sample-logs/sample.log`
4. See results!

Done! 🎉

---

## Common Issues? See Full Guides

- **Setup issues?** → Read `SETUP_GUIDE.md`
- **API questions?** → See `API_TESTING.md`
- **More details?** → Check `README.md`

## What to Do Next

1. Change email in `backend/.env`
2. Upload your own logs
3. View dashboard
4. Check alerts

Enjoy! 🛡️
