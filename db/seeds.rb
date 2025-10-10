# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).
#
# Example:
#
#   ["Action", "Comedy", "Drama", "Horror"].each do |genre_name|
#     MovieGenre.find_or_create_by!(name: genre_name)
#   end

["alice@email.com", "bob@email.com", "carol@email.com"].each do |email|
  User.find_or_create_by!(email:) do |user|
    user.password = "password"
  end
end

["Project A", "Project B", "Project C"].each do |name|
    Project.find_or_create_by!(name:, description: "#{name} description")
end

["Extraction 1", "Extraction 2", "Extraction 3"].each do |name|
  Extraction.find_or_create_by!(name:, user: User.first, project: Project.first)
end

["Extraction 1", "Extraction 2", "Extraction 3"].each do |name|
  Extraction.find_or_create_by!(name:, user: User.first, project: Project.second)
end