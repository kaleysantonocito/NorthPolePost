
# Letters to Santa

Letters to Santa is a Christmas-themed web application designed to help parents organize their children's Christmas wishes. Parents can create child profiles, submit letters to Santa, and use AI to automatically identify requested gifts.

The application organizes these requests into gift lists, allowing parents to track purchases and manage their holiday shopping in one place.

**Live Website:** https://kaleysantonocito.github.io/NorthPolePost/

## Features

### User Authentication
- User registration and login through Supabase Authentication
- Email confirmation and password recovery
- Secure authentication sessions
- User-specific data protected through Row Level Security (RLS)

### Child Profiles
- Add multiple children under one parent account
- Store each child's name and age
- Edit and delete child profiles
- View letters associated with each child

### Letters to Santa
- Write and submit personalized Christmas letters
- Associate each letter with a specific child
- Save letters to the database
- View previous letters and Santa's responses
- Delete previously submitted letters

### AI-Powered Gift Extraction
- Uses Google's Gemini API to process Christmas letters
- Generates a personalized response from Santa
- Identifies gifts requested within each letter
- Extracts gift names into structured data
- Automatically saves gifts under the appropriate child

### Gift List Management
- Automatically organizes extracted gifts by child
- Provides Amazon and Target shopping search links
- Mark gifts as purchased or not purchased
- Saves purchase statuses in the database
- Tracks total gifts, purchased gifts, and remaining gifts

### Dashboard
- View child profiles and recent letters
- Monitor total letters and gift requests
- View purchased and remaining gift counts
- Track overall shopping progress through a progress bar and percentage indicator
- View and update gift purchase statuses

## Technologies Used

| Technology | Purpose |
|------------|---------|
| HTML | Website structure |
| CSS | Styling and responsive design |
| JavaScript | Frontend functionality |
| Supabase PostgreSQL | Database storage |
| Supabase Authentication | User registration and login |
| Supabase Edge Functions | Server-side API processing |
| Google Gemini API | AI-generated replies and gift extraction |
| GitHub Pages | Website hosting |
| GitHub | Version control and collaboration |

## How It Works

1. **Create an Account:** A parent signs up or logs in.
2. **Add Children:** The parent creates individual profiles for their children.
3. **Write a Letter:** The parent submits a Christmas letter for a selected child.
4. **AI Processing:** The application sends the letter to a Supabase Edge Function that communicates with the Gemini API.
5. **Extract Gifts:** Gemini generates a reply from Santa and identifies requested gifts.
6. **Save Gift Requests:** Extracted gifts are stored in Supabase and linked to the child and letter.
7. **Track Purchases:** Parents can view gifts, access shopping links, and mark items as purchased.
8. **Monitor Progress:** The dashboard displays updated shopping totals and purchase progress.

## Database

The application uses Supabase PostgreSQL to store and manage user data, child profiles, letters, and gift requests.

### Main Tables

| Table | Description |
|-------|-------------|
| `profiles` | Stores parent profile information |
| `children` | Stores child profiles associated with parent accounts |
| `santa_letters` | Stores submitted letters and Santa's generated responses |
| `gift_requests` | Stores extracted gifts and their purchase status |

Foreign key relationships connect children, letters, and gift requests.

Row Level Security policies restrict access to records associated with the authenticated parent.

## AI Integration

The application integrates Google's Gemini API through a Supabase Edge Function named `santa-ai`.

When a parent submits a letter, the function sends its contents to Gemini with instructions to generate a short response from Santa and identify explicitly requested gifts.

Gemini returns structured JSON containing a reply and an array of gift names.

Example response:

```json
{
  "reply": "Ho ho ho! Thank you for your wonderful letter!",
  "gifts": [
    "Purple bicycle",
    "LEGO castle",
    "Stuffed unicorn"
  ]
}
```

The application processes this response and saves the extracted gifts in the `gift_requests` table.

The Gemini API key is stored securely using Supabase Edge Function secrets rather than being exposed in frontend code.

## Deployment

The frontend is hosted using GitHub Pages.

**Live Website:** https://kaleysantonocito.github.io/NorthPolePost/

Supabase provides the hosted PostgreSQL database, authentication services, and Edge Function used for Gemini integration.

### Running Locally

1. Clone or download the GitHub repository.
2. Open the project folder in Visual Studio Code.
3. Open `index.html` using Live Server.
4. Use the signup or login page to access the application.

A configured Supabase project and deployed `santa-ai` Edge Function are required for backend and AI functionality.

## Project Meaningfulness

Letters to Santa was designed to provide more functionality than a basic AI chatbot.

While an AI chatbot can identify gifts mentioned in a letter, this application combines AI processing with persistent database storage and holiday shopping management.

Parents can organize letters for multiple children, automatically save gift requests, access shopping links, and track which gifts have already been purchased.

This creates a centralized system for managing Christmas wishes rather than requiring users to manually organize AI-generated responses.

## Known Limitations

- Gift extraction depends on the availability of the Gemini API.
- Gemini API rate limits or temporary errors may prevent gift requests from being processed.
- Shopping links direct users to Amazon and Target search results rather than specific product listings.
- The application does not provide live product prices or inventory information.

## Project Team

**Kaley Santonocito and Avneet**

Developed for BCS 351 Web Development at Farmingdale State College.
