ALTER TABLE profiles 
ADD CONSTRAINT username_length_check 
CHECK (char_length(username) <= 25);
