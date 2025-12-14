-- Seed initial sweets data
INSERT INTO public.sweets (name, description, price, stock_quantity, category, image_url) VALUES
  ('Chocolate Truffles', 'Rich dark chocolate truffles with cocoa powder coating', 12.99, 50, 'Chocolate', '/placeholder.svg?height=200&width=200'),
  ('Gummy Bears', 'Assorted fruit-flavored gummy bears', 5.99, 100, 'Gummies', '/placeholder.svg?height=200&width=200'),
  ('Lollipops', 'Classic rainbow swirl lollipops', 3.49, 75, 'Hard Candy', '/placeholder.svg?height=200&width=200'),
  ('Caramel Chews', 'Soft and chewy caramel candies', 7.99, 60, 'Caramel', '/placeholder.svg?height=200&width=200'),
  ('Mint Chocolates', 'Refreshing mint-filled chocolate squares', 9.99, 45, 'Chocolate', '/placeholder.svg?height=200&width=200'),
  ('Sour Worms', 'Tangy sour gummy worms', 6.49, 80, 'Gummies', '/placeholder.svg?height=200&width=200'),
  ('Marshmallows', 'Fluffy vanilla marshmallows', 4.99, 90, 'Marshmallow', '/placeholder.svg?height=200&width=200'),
  ('Peanut Brittle', 'Crunchy peanut brittle with caramelized sugar', 8.99, 40, 'Brittle', '/placeholder.svg?height=200&width=200')
ON CONFLICT DO NOTHING;
