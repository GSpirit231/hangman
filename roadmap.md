# Hangman App Roadmap

## Milestone 1: Finalize the game rules and word controls — Complete

- Use a category slider with a Random option and a separate Easy/Hard/Impossible difficulty slider.
- Filter the bundled word bank by the selected category; show the selected category at the top during play.
- Keep all word tiers family-friendly. Increase difficulty through longer and less familiar words.
- Bundle the categorized word bank for offline play.
- Exclude letter-reveal hints.

## Milestone 2: Build the core game — In progress

- Create the browser app with HTML, CSS, and JavaScript, including the chalkboard-style game screen.
- Implement random word selection from the bundled dictionary.
- Add keyboard letter guesses and track incorrect guesses, with a limit of six.
- Display guessed letters and the evolving Hangman drawing.
- Expand and verify the bundled family-friendly word bank; the current starter bank has 288 words and does not yet meet the “large dictionary” goal.

## Milestone 3: Complete round flow and settings — In progress

- Add category and difficulty controls based on the finalized rules.
- Detect wins and losses. (Implemented)
- Reveal the word after a loss. (Implemented)
- Offer a button to start another round after either outcome. (Implemented)
- Keep the word hidden until the player presses Go. (Implemented)
- Add a Go button beside the settings controls. (Implemented)
- Add a two-player mode where Player 1 enters a word and presses Go to begin. (Implemented)
- Ask players to choose one-player or two-player mode before showing the game controls. (Implemented)

## Milestone 4: Polish and verify the app

- Refine the chalkboard styling and make the layout work on desktop and mobile screens.
- Check keyboard interaction, round outcomes, word selection, and replay flow.
- Confirm the bundled dictionary works offline and handles the selected categories and tiers.
