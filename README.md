
# Instagram Unread Reels Auto-Liker Bot

## Overview

This project is a powerful automation tool built with Node.js and Puppeteer that helps you manage your Instagram Direct inbox more efficiently. It automatically logs into your Instagram account using your saved cookies, scans for unread chat messages, and reacts with a ❤️ (heart) to any new reels found in those chats. The bot is designed for personal productivity, ensuring you never miss a reel from your friends—while also allowing you to ignore specific users.

---

## Table of Contents

- [Features](#features)
- [How It Works](#how-it-works)
- [Technical Requirements](#technical-requirements)
- [Setup Instructions](#setup-instructions)
- [Usage Guide](#usage-guide)
- [Configuration](#configuration)
- [Best Practices & Warnings](#best-practices--warnings)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)
- [Disclaimer](#disclaimer)

---

## Features

- **Automated Instagram Login**: Uses your exported cookies to log in securely, so you never have to enter your password in the script.
- **Unread Chat Detection**: Scans your Instagram Direct inbox for chats with unread messages.
- **Reel Reaction Automation**: Automatically reacts with a heart (❤️) to any new reels in unread chats.
- **Ignore List**: Easily skip reacting to reels from specific users by adding their names to a list.
- **Human-like Delays**: Adds random delays between actions to mimic human behavior and reduce the risk of detection.
- **Visible Browser Mode**: Runs in non-headless mode by default, so you can watch the automation in real time.
- **Easy Customization**: Simple code structure for adding new features or adjusting behavior.

---

## How It Works

1. **Cookie-Based Login**: The bot loads your Instagram cookies from a local `cookies.json` file and uses them to authenticate your session.
2. **Inbox Navigation**: It navigates to your Instagram Direct inbox and waits for chats to load.
3. **Unread Chat Scanning**: The script identifies all chats with unread messages, scrolling if necessary to load more.
4. **Reel Detection & Reaction**: For each unread chat, it opens the chat, finds any new reels, and reacts to them with a heart emoji.
5. **Ignore List Filtering**: If a chat is from a user in your ignore list, the bot skips reacting to their reels.
6. **Completion**: Once all unread chats are processed, the bot logs completion and can be closed manually.

---

## Technical Requirements

- **Node.js** (v16 or higher recommended)
- **npm** (Node Package Manager)
- **Google Chrome** (for cookie export; Puppeteer uses its own Chromium)
- **Instagram Account** (with active Direct messages)
- **A valid `cookies.json` file** (see below for instructions)

---

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/shubham-0707/instagram-automation.git
cd instagram-bot
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Export Your Instagram Cookies

To allow the bot to log in without your password, you need to export your Instagram cookies:

1. Log in to [Instagram](https://www.instagram.com) in your browser.
2. Use a browser extension such as [EditThisCookie](https://chrome.google.com/webstore/detail/editthiscookie/fngmhnnpilhplaeedifhccceomclgfbg) or [Cookie-Editor](https://chrome.google.com/webstore/detail/cookie-editor/hlkenndednhfkekhgcdicdfddnkalmdm) to export your cookies as JSON.
3. Save the exported cookies as `cookies.json` in the root directory of this project.

**Note:** Your cookies file should be kept private and secure. Do not share it or commit it to public repositories.

### 4. Configure the Ignore List (Optional)

If you want to skip reacting to reels from certain users (e.g., yourself or close friends), edit the `IGNORE_FRIENDS` array in `index.js` and add their Instagram display names as strings.

### 5. Run the Bot

```bash
node index.js
```

The browser will open, log in with your cookies, and start processing unread chats. The bot will react to any new reels in unread chats with a ❤️.

---

## Usage Guide

1. **Start the bot** as described above.
2. **Monitor the browser window** as the bot logs in and processes your unread chats. You can see which chats are being opened and which reels are being reacted to.
3. **Interrupt the bot** at any time by closing the browser window or pressing `Ctrl+C` in your terminal.
4. **Update your cookies** if you are logged out or if Instagram prompts for re-authentication.

---

## Configuration

- **Ignore List**: Edit the `IGNORE_FRIENDS` array in `index.js` to add or remove users you want the bot to skip.
- **Headless Mode**: By default, the bot runs in visible mode (`headless: false`). To run in the background, change this to `true` in the Puppeteer launch options in `index.js`.
- **Delay Settings**: The bot uses built-in delays to mimic human behavior. You can adjust the delay durations in the code if needed.

---

## Best Practices & Warnings

> **⚠️ WARNING:**
>
> - **Use this bot at your own risk.** Instagram may restrict or ban accounts that use automation tools. Use responsibly and avoid running the bot too frequently.
> - **Do not share your `cookies.json` file** with anyone. It grants full access to your Instagram account.
> - **Keep your dependencies up to date** to avoid security vulnerabilities.
> - **Monitor the bot** while it runs, especially after Instagram UI updates, as selectors may change and break the script.
> - **Educational and personal use only.** Do not use this bot for spamming or violating Instagram's terms of service.

---

## Troubleshooting

- **Login Issues**: If the bot fails to log in, ensure your `cookies.json` is valid and up to date. Try exporting your cookies again if needed.
- **Selector Errors**: If you see errors about missing selectors, Instagram's web interface may have changed. Check for updates to this repository or update the selectors in `index.js` yourself.
- **Bot Not Reacting**: Make sure there are unread chats with reels in your inbox. Also, check that the ignore list does not include the users you want to react to.
- **Browser Not Opening**: Ensure you have the required version of Node.js and that all dependencies are installed.

---

## Contributing

Contributions are welcome! If you have suggestions for improvements, bug fixes, or new features, feel free to open an issue or submit a pull request.

---

## License

This project is licensed under the ISC License. See the [LICENSE](LICENSE) file for details.

---

## Author

- [Shubham Singh](https://github.com/shubham-0707)

---

## Disclaimer

This project is for educational and personal use only. Use at your own risk. The author is not responsible for any account issues, bans, or data loss resulting from use of this bot. By using this tool, you agree to comply with Instagram's terms of service and all applicable laws.
