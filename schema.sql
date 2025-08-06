-- LawVriksh Credit Management System Database Schema

-- Drop tables if they exist (for clean setup)
DROP TABLE IF EXISTS credits CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS credit_transactions CASCADE;

-- Create users table
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

-- Create credits table
CREATE TABLE credits (
    user_id INTEGER PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    credits INTEGER NOT NULL DEFAULT 0 CHECK (credits >= 0),
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create credit_transactions table for audit trail
CREATE TABLE credit_transactions (
    transaction_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('ADD', 'DEDUCT', 'RESET', 'DAILY_BONUS')),
    amount INTEGER NOT NULL,
    previous_balance INTEGER NOT NULL,
    new_balance INTEGER NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_credits_user_id ON credits(user_id);
CREATE INDEX idx_credits_last_updated ON credits(last_updated);
CREATE INDEX idx_credit_transactions_user_id ON credit_transactions(user_id);
CREATE INDEX idx_credit_transactions_type ON credit_transactions(transaction_type);
CREATE INDEX idx_credit_transactions_created_at ON credit_transactions(created_at);

-- Create function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update timestamps
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_credits_updated_at 
    BEFORE UPDATE ON credits 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE users IS 'Stores user information';
COMMENT ON TABLE credits IS 'Stores current credit balance for each user';
COMMENT ON TABLE credit_transactions IS 'Audit trail for all credit transactions';

COMMENT ON COLUMN users.user_id IS 'Primary key, auto-incrementing user identifier';
COMMENT ON COLUMN users.email IS 'Unique email address for the user';
COMMENT ON COLUMN users.name IS 'Full name of the user';

COMMENT ON COLUMN credits.user_id IS 'Foreign key reference to users table';
COMMENT ON COLUMN credits.credits IS 'Current credit balance, cannot be negative';
COMMENT ON COLUMN credits.last_updated IS 'Timestamp of last credit modification';

COMMENT ON COLUMN credit_transactions.transaction_type IS 'Type of transaction: ADD, DEDUCT, RESET, or DAILY_BONUS';
COMMENT ON COLUMN credit_transactions.amount IS 'Amount of credits involved in transaction';
COMMENT ON COLUMN credit_transactions.previous_balance IS 'Credit balance before transaction';
COMMENT ON COLUMN credit_transactions.new_balance IS 'Credit balance after transaction';
