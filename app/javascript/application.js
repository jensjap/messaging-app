// Configure your import map in config/importmap.rb. Read more: https://github.com/rails/importmap-rails
import "@hotwired/turbo-rails"
import "controllers"

import "trix"
import "@rails/actiontext"

document.addEventListener('input', function(e) {
  if (e.target.matches('.trix-content')) {
    const value = e.target.innerText;
    // Modified regex to allow more characters like hyphens and dots in emails/names
    const match = value.match(/@([\w\-\.]*)$/); 
    if (match) {
      fetch(`/search/mention_objects?q=${match[1]}`)
        .then(res => res.json())
        .then(data => {
          showMentionDropdown(e.target, data);
        });
    } else {
      removeMentionDropdown();
    }
  }
});

function showMentionDropdown(target, data) {
  removeMentionDropdown();

  // --- Step 1: Flatten the Nested Extractions ---
  let allExtractions = [];
  data.projects.forEach(project => {
    project.extractions.forEach(extraction => {
      // Create a unified object for display, including the parent project name
      allExtractions.push({
        id: extraction.id,
        name: extraction.name,
        // Add context for the display name and insert function
        displayName: `${extraction.name} (in ${project.name})`,
        insertionName: extraction.name // Use the extraction name for insertion
      });
    });
  });

  // Filter out projects that only matched because their extraction matched
  const matchedProjects = data.projects.filter(p => p.extractions.length === 0 || p.extractions.length > 0 && p.extractions.some(e => p.name.toLowerCase().includes(e.name.toLowerCase()) || p.extractions.length === 0));

  // If both sections are empty, don't show the dropdown
  if (data.users.length === 0 && data.projects.length === 0 && allExtractions.length === 0) {
    return;
  }
  
  const dropdown = document.createElement('div');
  dropdown.className = 'mention-dropdown';
  dropdown.style.position = 'absolute';
  dropdown.style.background = '#fff';
  dropdown.style.border = '1px solid #ccc';
  dropdown.style.zIndex = 1000;
  dropdown.style.maxHeight = '200px';
  dropdown.style.overflowY = 'auto';

  function addSection(title, items, key) {
    if (items.length === 0) return;
    const section = document.createElement('div');
    section.className = 'mention-section';
    const header = document.createElement('div');
    header.textContent = title;
    header.style.fontWeight = 'bold';
    header.style.padding = '4px 8px';
    section.appendChild(header);

    items.forEach(item => {
      const option = document.createElement('div');
      option.className = 'mention-option';
      
      // --- Use displayName for Extractions, or email/name for others ---
      option.textContent = item.displayName || item.email || item.name;
      
      option.style.padding = '4px 8px';
      option.style.cursor = 'pointer';
      option.addEventListener('mousedown', function(ev) {
        ev.preventDefault();
        insertMention(target, item, key);
        removeMentionDropdown();
      });
      section.appendChild(option);
    });
    dropdown.appendChild(section);
  }

  // --- Call addSection with the flattened extractions ---
  addSection('Users', data.users, 'user');
  addSection('Projects', data.projects, 'project');
  addSection('Extractions', allExtractions, 'extraction'); // Use the flattened array

  document.body.appendChild(dropdown);

  // Position dropdown below the trix editor (unchanged)
  const rect = target.getBoundingClientRect();
  dropdown.style.left = `${rect.left}px`;
  dropdown.style.top = `${rect.bottom}px`;
}

function removeMentionDropdown() {
  const existing = document.querySelector('.mention-dropdown');
  if (existing) existing.remove();
}

/**
 * Inserts the mention into the Trix editor as a hyperlink or formatted text.
 */
function insertMention(target, item, type) {
  const editorElement = target.closest('trix-editor');
  if (!editorElement) return;

  const trixEditor = editorElement.editor;
  
  let linkURL;
  let textToInsert;
  
  // 1. Determine the text and URL based on the item type
  if (type === 'user') {
    // Format: @[user.email](mailto:user.email)
    textToInsert = `@${item.email}`;
    linkURL = `mailto:${item.email}`;
  } else if (type === 'extraction') {
    // Format: @[extraction.name](/extraction/:id/edit)
    // Use item.insertionName (which is just item.name) for the text
    textToInsert = `@${item.name}`; 
    linkURL = `/extractions/${item.id}/edit`;
  } else if (type === 'project') {
    // Format: @[project.name](/projects/:id/edit)
    textToInsert = `@${item.name}`;
    linkURL = `/projects/${item.id}/edit`;
  } else {
    // Fallback for unexpected type
    textToInsert = `@${item.name || item.email}`;
    linkURL = null; 
  }

  // 2. Delete the current query text
  const selection = trixEditor.getSelectedRange();
  const text = trixEditor.getDocument().toString();
  const beforeCursor = text.slice(0, selection[0]);
  const atMatch = beforeCursor.match(/@([\w\-\.]*)$/);
  
  if (atMatch) {
    const start = selection[0] - atMatch[0].length;
    trixEditor.setSelectedRange([start, selection[0]]);
    trixEditor.deleteInDirection("forward");
  }

  // 3. Insert the content
  if (linkURL) {
    // Trix API for inserting a link: 
    // Set the link format, insert the text, then unset the link format
    trixEditor.recordUndoEntry(`Insert ${type} mention`);
    trixEditor.insertString(textToInsert);
    // Find the range of the text we just inserted
    const insertedStart = trixEditor.getSelectedRange()[0] - textToInsert.length;
    const insertedEnd = trixEditor.getSelectedRange()[0];
    
    // Select the inserted text and apply the link format
    trixEditor.setSelectedRange([insertedStart, insertedEnd]);
    trixEditor.activateAttribute("href", linkURL);
    
    // Move the cursor to the end and insert a space
    trixEditor.setSelectedRange([insertedEnd, insertedEnd]);
    trixEditor.insertString(' ');
  } else {
    // If no link, just insert the text and a space
    trixEditor.insertString(textToInsert + ' ');
  }
}