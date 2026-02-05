I want to build a website for a sequence of decisions for a pitch generator, after the user answers the questions, a pitch is generated using the claude Opus 4.5 api. The prompt should be first formed by the entire list of questions, and pitch is generated. After the pitch is shown to the user, there is a set of buttons (from 0, 0.5, 1 to 10 million) asking the user how much money they would personally invest in this project (assuming they are a VC and have 100 million to invest) based on how good, how convincing, the pitch is and how likely the pitched idea is going to make money and provide good returns of investment.

For the final page investment amount buttons: to select from the following      
  options: $500, $1000, $5000, $10000, $50000, 100000, 300000, 500000, 1 million, 5 million, 10 million, 30 million, 50 million 100 million. Assuming the user is      
  an investor with 100 million to invest, how much would she/he invest in this company based on how good the pitch is - which says how good the company is and        
  how likely it is going to make money.  

Note we want to be able to log all of the users responses in csv format, append to one csv file with table columns as the index of the questions. Also add two time columns: the time of answering the first question, and the time after rating the final investment. Also add the rating/investment column, to store the result o the user investment amount response. add one final column for the LLM model being used, in this case 'claude Opus 4.5'. 

Could you first help me build this website? I suppose you'll need to generate (1) some front end code to show the page with html or javascript (2) the llm call code logic with claude/anthropic apis (3) the logging code perhaps included in html/javascript to log the data to a csv file in the same folder as the index page, later this can be modified to use AWS logging api's, but no need to including logging now. 

Please try to make the code minimal, concise. It should also be easy to deploy (e.g. copy to a public folder and start an HTML server) Could we do this step by step and review each block of the code? 

The sequential questions to ask users are below: 

1. Which scope does your tech startup serve? 
2B (services businesses, enterprises, private companies and startups), 2C (to individual users, customers, professionals) 

2. Which industry does your tech startup serve? 

Information technology, financial services, travel, legal services, education, automobile, public transportation, manufacturing, commerce, e-commerce, healthcare

3. What is your broad investment theme? 

AI:foundational models, AI:LLM, AI: vision - perception: AI: vision - GenAI, AI: context graphs, AI: reinforcement learning, AI: robotics, AI: infrastructure, hardtech: computing hardware, hardtech: wearable devices, hardtech: aerospace, space travel, quantum computing, semiconductor or optimal devices 

4. How much seed investment do you plan to pitch for? 

0.5 million, 1 to 5 million, 5-15 million, 14-30million, 30-100 million, more

5. How many co-founders (total including you) do you have? 
1, 2, 3, 4, 5 

6. How big is the founding team? 
1, 2-5, 6-15, 15-30 

7. How long is your pitch? 

1 paragraph, 2 paragraph, 3 paragraph, 5 paragraphs, 2 pages (10 paragraphs) 

8. How urgent is the problem you’re trying to solve? 
Very urgent, ok urgent, not urgent 

9. How series is the problem you’re trying to solve? 
Very urgent, ok urgent, not urgent 

10. Would you like to use an analogy? 
yes/no 

11. Would you like to use an example or anecdote? 
yes/no 

12. Do you want to relate to an investor's personal expertise or experience? 
yes/no 

13. What are a few of your investors special expertise, for example portfolio companies they invested in, industries they like, technologies they like or have written a post on?
… 

14. Could you write a simple outline of your idea? 
…. 
