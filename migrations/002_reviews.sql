CREATE TABLE reviews (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  text NOT NULL REFERENCES tenants (id),
  item_id    uuid NOT NULL REFERENCES content_items (id),
  reviewer   text NOT NULL,
  decision   text NOT NULL CHECK (decision IN ('approved', 'rejected')),
  comment    text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX reviews_item_idx ON reviews (tenant_id, item_id);
