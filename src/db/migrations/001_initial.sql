-- Create task status enum
CREATE TYPE task_status AS ENUM ('PENDING', 'IN_PROGRESS', 'DONE');

-- Create tasks table
CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status task_status NOT NULL DEFAULT 'PENDING',
  due_date DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Insert sample tasks
INSERT INTO tasks (title, description, status, due_date) VALUES
  ('Complete project proposal', 'Write and submit the Q1 project proposal', 'IN_PROGRESS', '2024-01-15'),
  ('Review PR #123', 'Code review for authentication feature', 'PENDING', '2024-01-10'),
  ('Fix bug in login flow', 'Users cannot reset password', 'DONE', '2024-01-05'),
  ('Update documentation', 'Add API documentation for new endpoints', 'PENDING', '2024-01-20'),
  ('Deploy to staging', 'Deploy latest changes to staging environment', 'PENDING', '2024-01-12')
ON CONFLICT DO NOTHING;
