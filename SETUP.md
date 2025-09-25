# 🚀 Interwise Setup Guide

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database Configuration
DB_USER=your_db_user
DB_HOST=localhost
DB_DATABASE=interwise_db
DB_PASSWORD=your_db_password
DB_PORT=5432

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here

# API Keys
RAPIDAPI_KEY=your_rapidapi_key_here
RAPIDAPI_HOST=yahoo-finance15.p.rapidapi.com

# Server Configuration
PORT=5000
NODE_ENV=development

# Optional: News API (for enhanced news features)
NEWS_API_KEY=your_news_api_key_here
```

## Getting API Keys

### 1. RapidAPI (Yahoo Finance)
1. Go to [RapidAPI](https://rapidapi.com/)
2. Sign up for a free account
3. Search for "Yahoo Finance" API
4. Subscribe to the free plan
5. Copy your API key and host

### 2. News API (Optional)
1. Go to [NewsAPI](https://newsapi.org/)
2. Sign up for a free account
3. Get your API key
4. Add it to the .env file

## Database Setup

### PostgreSQL Installation
1. Download and install PostgreSQL from [postgresql.org](https://www.postgresql.org/download/)
2. Create a new database:
   ```sql
   CREATE DATABASE interwise_db;
   ```

### Database Tables
The application will automatically create the required tables, but you can also create them manually:

```sql
-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  risk_profile VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Assets table
CREATE TABLE assets (
  id SERIAL PRIMARY KEY,
  ticker_symbol VARCHAR(10) UNIQUE NOT NULL,
  company_name VARCHAR(255),
  asset_type VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions table
CREATE TABLE transactions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  asset_id INTEGER REFERENCES assets(id),
  transaction_type VARCHAR(10) NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  price_per_unit DECIMAL(10,2) NOT NULL,
  transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd interwise
   ```

2. **Install server dependencies**
   ```bash
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Set up environment variables**
   - Copy the environment variables above
   - Create a `.env` file in the root directory
   - Fill in your actual values

5. **Start the application**
   ```bash
   # Start the server
   npm run dev
   
   # In a new terminal, start the client
   cd client
   npm start
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure PostgreSQL is running
   - Check your database credentials in .env
   - Verify the database exists

2. **API Key Errors**
   - Ensure your RapidAPI key is valid
   - Check your subscription status
   - Verify the API host is correct

3. **Port Already in Use**
   - Change the PORT in .env file
   - Kill processes using the port
   - Use `npm run dev` to start with nodemon

4. **Module Not Found Errors**
   - Run `npm install` in both root and client directories
   - Clear node_modules and reinstall
   - Check Node.js version (v16+ required)

### Development Tips

1. **Hot Reload**: The server uses nodemon for automatic restarts
2. **Client Hot Reload**: React development server provides hot reloading
3. **Database Changes**: The app will create tables automatically
4. **API Limits**: Free RapidAPI plans have rate limits

## Production Deployment

1. **Build the client**
   ```bash
   cd client
   npm run build
   ```

2. **Set production environment variables**
   ```env
   NODE_ENV=production
   PORT=5000
   ```

3. **Start the production server**
   ```bash
   npm start
   ```

## Support

If you encounter any issues:
1. Check the console for error messages
2. Verify all environment variables are set
3. Ensure all dependencies are installed
4. Check the database connection
5. Review the API key configuration










