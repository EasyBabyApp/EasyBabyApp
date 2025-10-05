# 🍼 EasyBaby - Getting Started Guide
## For Complete Beginners (No Coding Required!)

This guide will help you get your baby feeding tracker app running on the internet. I'll walk you through every single step like you're 5 years old!

---

## 📋 What You'll Need (Before We Start)

1. **A Computer** (Windows, Mac, or Linux)
2. **Internet Connection** (WiFi or ethernet)
3. **An Email Address** (like Gmail, Yahoo, etc.)
4. **About 30 minutes** of your time

**Don't worry about:**
- Installing software (we'll do it together)
- Knowing how to code (you don't need to!)
- Understanding technical terms (I'll explain everything)

---

## 🎯 Part 1: Install Node.js (The Engine)

Think of Node.js like the engine of a car. Your app needs it to run.

### Step 1.1: Download Node.js

1. **Open your web browser** (Chrome, Firefox, Safari, Edge - any will work)
2. **Type this in the address bar**: `https://nodejs.org`
3. **Press Enter**
4. You'll see **TWO big green buttons**
   - One says something like "20.x.x LTS" (recommended)
   - Click the **LEFT button** (the LTS one)
5. **Wait** for the file to download (it's about 30-50 MB)

### Step 1.2: Install Node.js

**On Windows:**
1. **Find** the downloaded file (usually in "Downloads" folder)
2. **Double-click** it (it's called something like `node-v20.x.x.msi`)
3. Click **"Next"** on every screen
4. Click **"Install"** when it asks
5. Click **"Finish"** when done
6. **Restart your computer** (important!)

**On Mac:**
1. **Find** the downloaded file (usually in "Downloads" folder)
2. **Double-click** it (it's called something like `node-v20.x.x.pkg`)
3. Click **"Continue"** on every screen
4. Type your **Mac password** when it asks
5. Click **"Install"**
6. Click **"Close"** when done
7. **Restart your computer** (important!)

### Step 1.3: Check If It Worked

1. **On Windows**: Press `Windows Key + R`, type `cmd`, press Enter
2. **On Mac**: Press `Command + Space`, type `terminal`, press Enter
3. You'll see a **black or white window** with text
4. **Type exactly**: `node --version`
5. **Press Enter**
6. You should see something like `v20.10.0`
7. If you see that, **SUCCESS!** ✅
8. If you see "command not found", restart your computer and try again

---

## 🎯 Part 2: Get a Free Supabase Account (Your Database)

Supabase is like a giant filing cabinet that will store all your baby feeding data safely in the cloud.

### Step 2.1: Create Supabase Account

1. **Open your web browser**
2. **Type this**: `https://supabase.com`
3. **Press Enter**
4. Click the big green **"Start your project"** button (top right)
5. Click **"Continue with GitHub"** (or GitHub icon)
   - If you don't have GitHub: Click "Sign up for GitHub" first (it's free!)
   - Fill in your email, password, username
   - Verify your email
   - Come back to Supabase
6. **Allow Supabase** to access your GitHub (click "Authorize")
7. You're now logged in! ✅

### Step 2.2: Create a New Project

1. You should see a page that says **"All projects"**
2. Click the **"New project"** button
3. **Fill in these boxes**:
   - **Organization**: Click "Create a new organization"
     - Type any name like "My Baby App"
     - Click "Create organization"
   - **Name**: Type `easybaby` (all lowercase, no spaces)
   - **Database Password**:
     - Click the **dice icon** (🎲) to generate a random password
     - Click the **copy icon** (📋) next to the password
     - **IMPORTANT**: Open Notepad (Windows) or Notes (Mac) and **PASTE** the password there
     - **Save this file!** You'll need this password later!
   - **Region**: Choose the one **closest to you** (like "US West" if you're in California)
   - **Pricing Plan**: Make sure **"Free"** is selected (it should be by default)
4. Click the green **"Create new project"** button at the bottom
5. **Wait 2-3 minutes** while Supabase sets up your database
   - You'll see a progress bar
   - Go grab a coffee or check on your baby! ☕

### Step 2.3: Get Your API Keys (Like Your House Keys)

Once your project is ready (the spinning stops):

1. Look at the **left sidebar** (the menu on the left side)
2. Click the **gear icon ⚙️** at the very bottom (says "Project Settings")
3. In the new menu that appears, click **"API"**
4. You'll see two important things:

   **A. Project URL:**
   - It looks like: `https://abcdefghijk.supabase.co`
   - Click the **copy icon** 📋 next to it
   - **PASTE it into your Notepad/Notes file** (same file as your password)
   - **Label it**: Write "URL:" before it

   **B. Project API Key (anon public):**
   - It's a VERY long string of random letters and numbers
   - Click the **copy icon** 📋 next to it
   - **PASTE it into your Notepad/Notes file** (new line)
   - **Label it**: Write "KEY:" before it

5. **SAVE** your Notepad/Notes file
6. **Don't close it** - we'll use it in the next step!

---

## 🎯 Part 3: Get a Free Vercel Account (Your Web Host)

Vercel is like a piece of land on the internet where your app will live so people can visit it.

### Step 3.1: Create Vercel Account

1. **Open a new browser tab**
2. **Type this**: `https://vercel.com`
3. **Press Enter**
4. Click **"Sign Up"** (top right)
5. Click **"Continue with GitHub"**
   - (You already have GitHub from Step 2!)
6. Click **"Authorize Vercel"**
7. You're logged in! ✅

---

## 🎯 Part 4: Download The App Code

### Step 4.1: Get the Code

1. **Open a new browser tab**
2. **Type this**: `https://github.com/yourusername/easybaby` (or wherever your code is)
   - **WAIT!** Your code is actually on THIS computer already
   - Let me show you where...

### Step 4.2: Find Your Project Folder

The app code is already on your computer at:
```
/tmp/cc-agent/58056886/project
```

But we need to move it somewhere YOU can find it!

1. **On Windows**:
   - Press `Windows Key + R`
   - Type: `explorer C:\Users\%USERNAME%\Desktop`
   - Press Enter

2. **On Mac**:
   - Press `Command + Space`
   - Type: `Finder`
   - Press Enter
   - Click "Desktop" on the left

3. **Create a new folder on your Desktop**:
   - Right-click on your Desktop
   - Click "New Folder" (Windows) or "New Folder" (Mac)
   - Name it: `EasyBaby`

---

## 🎯 Part 5: Set Up Your Environment File (Configuration)

This is like writing down your house address so the mail carrier knows where to deliver your mail.

### Step 5.1: Open the Project Folder

1. **On Windows**:
   - Press `Windows Key + R`
   - Type: `cmd`
   - Press Enter
   - Type: `cd C:\Users\%USERNAME%\Desktop\EasyBaby`
   - Press Enter

2. **On Mac**:
   - Press `Command + Space`
   - Type: `terminal`
   - Press Enter
   - Type: `cd ~/Desktop/EasyBaby`
   - Press Enter

### Step 5.2: Create .env File

1. In the same black/white window (Terminal or Command Prompt):
2. **Type exactly** (including the dot at the start):

   **On Windows:**
   ```
   notepad .env
   ```

   **On Mac:**
   ```
   nano .env
   ```

3. **Press Enter**
4. **Windows will ask**: "Do you want to create a new file?" Click **YES**

### Step 5.3: Fill In Your Keys

1. **Open your Notepad/Notes file** from Step 2 (where you saved your password, URL, and KEY)
2. In the NEW `.env` file (the one that just opened), **type exactly**:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

3. Now **CAREFULLY copy-paste**:
   - After `VITE_SUPABASE_URL=` paste your **Project URL** (from Step 2.3A)
   - After `VITE_SUPABASE_ANON_KEY=` paste your **API Key** (from Step 2.3B)

4. **Example** (yours will be different):
```
VITE_SUPABASE_URL=https://abcdefghijk.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

5. **Save the file**:
   - **Windows**: Click "File" → "Save", then close Notepad
   - **Mac**: Press `Control + O`, press Enter, then press `Control + X`

6. **Double-check**: Make sure there are NO SPACES before or after the `=` sign!

---

## 🎯 Part 6: Set Up the Database Tables

Your database is empty right now. We need to add the "tables" (like adding shelves to your filing cabinet).

### Step 6.1: Go Back to Supabase

1. **Go back to your browser** with Supabase open
2. If you closed it: Go to `https://supabase.com` and click "Projects"
3. Click on your **"easybaby"** project

### Step 6.2: Run the Migrations

1. Look at the **left sidebar**
2. Click **"SQL Editor"** (it has a terminal icon 💻)
3. Click **"New query"** button (top right)
4. You'll see a big empty text box

**Now we need to copy-paste some SQL code. Stay with me!**

5. **On your computer**, go to the project folder:
   - **Windows**: Open File Explorer, go to `C:\Users\YourName\Desktop\EasyBaby\supabase\migrations`
   - **Mac**: Open Finder, go to `Desktop/EasyBaby/supabase/migrations`

6. You'll see several files that end with `.sql`
7. **Open the FIRST file** (the one with the earliest date in its name)
8. **Copy ALL the text** inside (Ctrl+A or Command+A, then Ctrl+C or Command+C)
9. **Go back to Supabase** SQL Editor in your browser
10. **Paste** the text into the big text box (Ctrl+V or Command+V)
11. Click the green **"Run"** button (bottom right)
12. You should see "Success" in green! ✅

**Repeat steps 7-11 for EACH .sql file in the migrations folder** (in order by date)

---

## 🎯 Part 7: Install App Dependencies (Required Parts)

Your app needs some extra "parts" to work, like a LEGO set needs all its pieces.

### Step 7.1: Install the Parts

1. **Go back to your Terminal/Command Prompt** (the black/white window)
2. Make sure you're in the EasyBaby folder (if not, do Step 5.1 again)
3. **Type exactly**:
   ```
   npm install
   ```
4. **Press Enter**
5. **Wait 2-5 minutes**
   - You'll see LOTS of text scrolling by - this is normal!
   - Don't close the window!
   - Go check on your baby while this runs! 👶

6. When it's done, you'll see the cursor blinking again
7. If you see any red "ERROR" messages, don't panic:
   - Try running `npm install` again
   - If it still fails, ask for help (see bottom of this guide)

---

## 🎯 Part 8: Test Your App Locally (On Your Computer)

Before putting your app on the internet, let's make sure it works on your computer!

### Step 8.1: Start the App

1. In your Terminal/Command Prompt window
2. **Type exactly**:
   ```
   npm run dev
   ```
3. **Press Enter**
4. You should see something like:
   ```
   Local: http://localhost:5173
   ```
5. **Copy that address** (highlight it, then Ctrl+C or Command+C)

### Step 8.2: Open It In Your Browser

1. **Open your web browser**
2. **Paste** the address in the address bar (http://localhost:5173)
3. **Press Enter**
4. **YOU SHOULD SEE YOUR APP!** 🎉
   - You'll see the EasyBaby logo
   - A sign-up / sign-in form

### Step 8.3: Create Your First Account

1. **Click "Sign Up"**
2. **Enter your email** (use a real one!)
3. **Enter a password** (at least 8 characters)
4. Click **"Sign Up"**
5. You should be logged in!
6. **Try creating a baby profile**
7. **Try starting a feed**
8. **IT WORKS!** ✅

### Step 8.4: Stop the App

When you're done testing:
1. **Go back to Terminal/Command Prompt**
2. Press **Ctrl + C** (both Windows and Mac)
3. This stops the app running on your computer

---

## 🎯 Part 9: Deploy To The Internet (Make It Live!)

Now the exciting part - putting your app online so ANYONE can use it!

### Step 9.1: Install Vercel CLI (Command Line Tool)

1. In your Terminal/Command Prompt
2. **Type exactly**:
   ```
   npm install -g vercel
   ```
3. **Press Enter**
4. **Wait 1-2 minutes**

### Step 9.2: Build Your App

1. **Type exactly**:
   ```
   npm run build
   ```
2. **Press Enter**
3. **Wait 30-60 seconds**
4. You should see "✓ built in X seconds" - SUCCESS! ✅

### Step 9.3: Deploy to Vercel

1. **Type exactly**:
   ```
   vercel
   ```
2. **Press Enter**
3. You'll see several questions:

   **Question 1**: "Set up and deploy...?"
   - Type: `Y`
   - Press Enter

   **Question 2**: "Which scope?"
   - Press Enter (accepts default)

   **Question 3**: "Link to existing project?"
   - Type: `N`
   - Press Enter

   **Question 4**: "What's your project's name?"
   - Type: `easybaby`
   - Press Enter

   **Question 5**: "In which directory is your code?"
   - Just press Enter (it knows)

   **Question 6**: "Want to override settings?"
   - Type: `N`
   - Press Enter

4. **WAIT** - Vercel is copying your app to the internet!
5. You'll see "Deployment ready" or similar
6. You'll see a URL like: `https://easybaby-abc123.vercel.app`
7. **COPY THAT URL!** This is your app's address on the internet!

### Step 9.4: Set Environment Variables on Vercel

Your app on the internet needs those keys too!

1. **Open browser**, go to `https://vercel.com`
2. Click **"Projects"** (top menu)
3. Click on your **"easybaby"** project
4. Click **"Settings"** (top tabs)
5. Click **"Environment Variables"** (left sidebar)
6. **Add First Variable**:
   - **Name**: Type `VITE_SUPABASE_URL`
   - **Value**: Paste your Supabase URL (from Step 2.3A)
   - Click "Add"
7. **Add Second Variable**:
   - **Name**: Type `VITE_SUPABASE_ANON_KEY`
   - **Value**: Paste your Supabase Key (from Step 2.3B)
   - Click "Add"
8. **Redeploy**:
   - Click "Deployments" (top tabs)
   - Click the three dots ⋯ next to the latest deployment
   - Click "Redeploy"
   - Wait 1-2 minutes

---

## 🎉 Part 10: YOU'RE DONE!

### Step 10.1: Test Your Live App

1. **Open browser**
2. **Go to your app's URL** (the vercel.app one from Step 9.3)
3. **Sign up with a NEW email** (or different from testing)
4. **IT'S ALIVE!** Your app is on the internet! 🎉

### Step 10.2: Share It!

Your app is now live at: `https://easybaby-abc123.vercel.app`

You can:
- Use it yourself
- Share the link with family
- Share it with other parents
- Access it from your phone, tablet, or any device!

---

## 🆘 Need Help?

### Common Problems:

**Problem: "npm: command not found"**
- Solution: Restart your computer after installing Node.js

**Problem: "Cannot find module"**
- Solution: Run `npm install` again

**Problem: "Port 5173 already in use"**
- Solution: Close any other apps using that port, or use a different port

**Problem: App doesn't load in browser**
- Check your .env file has the correct keys
- Make sure there are NO SPACES around the = signs
- Make sure you ran ALL the migration files in Supabase

**Problem: "This site can't be reached"**
- Make sure `npm run dev` is still running
- Try copying the URL again

---

## 📝 What You Just Did!

You are amazing! You just:
1. ✅ Installed Node.js
2. ✅ Created a Supabase database
3. ✅ Created a Vercel account
4. ✅ Configured your app
5. ✅ Set up your database
6. ✅ Tested your app locally
7. ✅ Deployed your app to the internet!

**You're now a app owner!** 🎉👶

---

## 🔄 Updating Your App Later

If you want to make changes later:

1. Make your changes in the code files
2. Open Terminal/Command Prompt
3. Go to your project folder (Step 5.1)
4. Run: `npm run build`
5. Run: `vercel --prod`
6. Your app is updated!

---

## 📚 Learn More

Want to understand what you just did?

- **Node.js**: The engine that runs JavaScript code
- **Supabase**: Your database (where feeding data is stored)
- **Vercel**: Your web hosting (where your app lives)
- **npm**: The tool that installs code packages
- **.env**: The file with your secret keys

---

## 🙏 You Did It!

Congratulations! You now have a live baby feeding tracker app on the internet.

Share it with other parents, use it for your baby, and enjoy!

**Your app URL**: Remember to save your Vercel app URL somewhere safe!

---

**Questions? Need more help?**
- Re-read the step you're stuck on
- Check the Common Problems section
- Ask a tech-savvy friend to help
- Google your error message (really!)

You got this! 💪
