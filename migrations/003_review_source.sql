ALTER TABLE reviews
  ADD COLUMN source text NOT NULL CHECK (source IN ('single', 'bulk'));
