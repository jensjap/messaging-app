bundle install
bin/rails db:seed
bin/rails s

Navigate to http://localhost:3000/messages/new
Type @
Optional text to filter
Select option

TODO: process the message (see model/message.rb) and based on the @ type do something clever.