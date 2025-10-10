class Message < ApplicationRecord
  belongs_to :user
  has_rich_text :content

  # after_save :process_mentions

  private

    def process_mentions
      mentioned_objects = content.body.to_s.scan(/@(\w+)/).flatten
      mentioned_objects.each do |obj|
        user = User.find_by(username: obj)
        if user
          # Handle user mention (e.g., send notification)
          puts "User mentioned: #{user.username}"
        else
          project = Project.find_by(name: obj)
          if project
            # Handle project mention (e.g., link to project)
            puts "Project mentioned: #{project.name}"
          else
            extraction = Extraction.find_by(name: obj)
            if extraction
              # Handle extraction mention (e.g., link to extraction)
              puts "Extraction mentioned: #{extraction.name}"
            end
          end
        end
      end
    end
end
