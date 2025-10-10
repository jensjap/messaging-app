class SearchController < ApplicationController
  def mention_objects
    query = params[:q]

    # Find users matching query
    users = User.where("email LIKE ?", "%#{query}%")

    # Find projects matching query
    matched_projects = Project.where("name LIKE ?", "%#{query}%")

    # Find extractions matching query
    matched_extractions = Extraction.where("name LIKE ?", "%#{query}%").includes(:project)

    # Build a hash of projects with their matched extractions
    project_hash = {}

    # Add projects that matched by name (with empty extractions for now)
    matched_projects.each do |project|
      project_hash[project.id] = {
        id: project.id,
        name: project.name,
        extractions: []
      }
    end

    # Add extractions that matched by name, nested under their project
    matched_extractions.each do |extraction|
      project = extraction.project
      project_hash[project.id] ||= {
        id: project.id,
        name: project.name,
        extractions: []
      }
      project_hash[project.id][:extractions] << { id: extraction.id, name: extraction.name }
    end

    payload = {
      users: users.map { |u| { id: u.id, email: u.email } },
      projects: project_hash.values
    }

    puts json: payload
    render json: payload
  end
end