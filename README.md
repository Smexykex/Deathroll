Discord API: https://discord.com/developers/docs/reference
Reference:    
https://dev.to/fellipeutaka/creating-your-first-discord-bot-using-typescript-1eh6   
https://www.zenrows.com/blog/web-scraping-typescript#retrieve-html   

From Copilot:   

Here's a quick guide to deploying your bot on Heroku:

1. Install Heroku CLI:   
If you haven't already, download and install the Heroku CLI from Heroku's website:
https://devcenter.heroku.com/articles/heroku-cli   

2. Create a Procfile:   
In your bot's root directory, create a file named Procfile with the following content:   
```
worker: node dist/index.js
```
Adjust the path to your bot's entry file if necessary.   

3. Initialize a Git Repository:   
```
git init
git add .
git commit -m "Initial commit"
```

4. Create a Heroku App:   
```
heroku create
```

5. Deploy Your Bot:   
```
git push heroku master
```

6. Set Environment Variables: Set your bot token and other config variables on Heroku:   
```
heroku config:set DISCORD_TOKEN=your_discord_bot_token
heroku config:set CLIENT_ID=your_client_id
``` 

7. Start the Worker:   
```
heroku ps:scale worker=1
```

After these steps, your bot should be running on Heroku and accessible 24/7.   
This setup can be easily adapted to other cloud services with minor adjustments.
