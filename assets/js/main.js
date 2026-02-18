console.log("Merriam-Webster Dictionary App");

// HTML elements
const searchInput = document.getElementById("searchWord");
const searchButton = document.getElementById("searchBtn");
const resultArea = document.getElementById("resultArea");

// API key
const API_KEY = "my-api-key";

// Search function
function handleSearch() {
  console.log("button clicked");
  const word = searchInput.value.trim();

  if (!word) {
    showEmptyState();
    return;
  }

  console.log(`User searched for: ${word}`);

  // Show loading state
  resultArea.innerHTML = `
        <div class="loading-indicator">
            <div class="loading-spinner"></div>
            <p>Searching for "${word}"...</p>
        </div>
    `;

  // API URL
  const url = `https://dictionaryapi.com/api/v3/references/sd4/json/${word}?key=${API_KEY}`;

  // Fetch the data
  fetch(url)
    .then(function (response) {
      console.log("Response received:", response);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then(function (data) {
      console.log("Data received:", data);
      displayResults(data, word);
    })
    .catch(function (error) {
      console.error("Error:", error);
      resultArea.innerHTML = `
                <div class="error-message">
                    <strong>⚠️ Something went wrong</strong>
                    <p style="margin-top: 0.5rem; font-size: 0.9rem;">${error.message}</p>
                </div>
            `;
    });
}

// Function to display results
function displayResults(data, searchedWord) {
  console.log("Displaying results for:", searchedWord);

  // Check if we got any data
  if (!data || data.length === 0) {
    resultArea.innerHTML = `
            <div class="message-info">
                <strong>"${searchedWord}"</strong> not found in the dictionary.
            </div>
        `;
    return;
  }

  // Check if the response is suggestions (array of strings)
  if (typeof data[0] === "string") {
    const suggestions = data.slice(0, 8);
    resultArea.innerHTML = `
            <div class="suggestion">
                <strong>Did you mean:</strong><br>
                <span style="display: inline-block; margin-top: 1rem; line-height: 2;">
                    ${suggestions
                      .map(
                        (word) =>
                          `<span style="display: inline-block; background: white; padding: 0.3rem 1rem; margin: 0.2rem; border-radius: 30px; border: 1px solid #ba0c2f; color: #ba0c2f; cursor: pointer;" onclick="document.getElementById('searchWord').value='${word}'; handleSearch()">${word}</span>`,
                      )
                      .join(" ")}
                </span>
            </div>
        `;
    return;
  }

  // Handle multiple entries (if the word has multiple definitions/entries)
  let html = '<div class="result-container">';

  data.forEach((entry, index) => {
    // Only process if it's a valid dictionary entry
    if (!entry || !entry.shortdef) return;

    const word = entry.meta?.id?.split(":")[0] || searchedWord;
    const partOfSpeech = entry.fl || "—";
    const definitions = entry.shortdef || [];
    const pronunciation = entry.hwi?.prs?.[0]?.mw || "";

    html += `
            <div class="entry-card">
                <div class="word-header">
                    <span class="word-headline">${word}</span>
                    ${pronunciation ? `<span class="pronunciation">/${pronunciation}/</span>` : ""}
                </div>
                
                <div class="part-of-speech">${partOfSpeech}</div>
                
                <div class="definitions-section">
        `;

    // Add definitions with numbers
    definitions.forEach((def, defIndex) => {
      html += `
                <div class="definition-item">
                    <span class="definition-number">${defIndex + 1}</span>
                    <div class="definition-text">
                        ${def}
                        ${
                          entry.dros && entry.dros[defIndex]
                            ? `<div class="example-sentence">"${entry.dros[defIndex].drp}"</div>`
                            : ""
                        }
                    </div>
                </div>
            `;
    });

    html += `
                </div>
            </div>
        `;

    // Add separator if there are more entries
    if (index < data.length - 1 && data[index + 1]?.shortdef) {
      html += `
                <div class="entries-divider">
                    <span>also</span>
                </div>
            `;
    }
  });

  html += "</div>";
  resultArea.innerHTML = html;
}

// Empty state function
function showEmptyState() {
  resultArea.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-icon">📖</div>
            <div class="empty-state-text">
                Enter a word above to look it up<br>
                <span style="font-size: 0.9rem; color: #9aa9b9; margin-top: 0.5rem; display: block;">
                    powered by Merriam-Webster's dictionary
                </span>
            </div>
        </div>
    `;
}

// Event listener for button
searchButton.addEventListener("click", handleSearch);

// Allow Enter key to search
searchInput.addEventListener("keypress", function (event) {
  if (event.key === "Enter") {
    handleSearch();
  }
});

// Show empty state on initial load
showEmptyState();
