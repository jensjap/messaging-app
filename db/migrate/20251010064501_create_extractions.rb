class CreateExtractions < ActiveRecord::Migration[8.0]
  def change
    create_table :extractions do |t|
      t.references :user, null: false, foreign_key: true
      t.references :project, null: false, foreign_key: true
      t.string :name

      t.timestamps
    end
  end
end
