const http = require('http');
const OpenAI = require('openai');

// Initialize OpenAI client (uses OPENAI_API_KEY env var)
const openai = new OpenAI();

// Prevent server crashes from unhandled errors
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

const YC_PITCH_PRINCIPLES = `
Key principles for a great startup pitch (from YC's guidance on building a great Series A pitch):

1. START WITH THE PROBLEM: Lead with a clear, compelling problem statement. Make the investor feel the pain. The best pitches make investors think "Yes, this is a real problem that needs solving."

2. SHOW, DON'T TELL: Use specific examples, numbers, and anecdotes rather than abstract claims. "We grew 20% month-over-month" beats "We're growing fast."

3. MARKET SIZE: Address a large market opportunity. Show you understand TAM/SAM/SOM. Investors want to see a path to a billion-dollar company.

4. UNIQUE INSIGHT: What do you know that others don't? What's your unfair advantage? Why will you win?

5. TRACTION: Show evidence of progress - users, revenue, partnerships, or validated learnings. Traction is the best proof of concept.

6. TEAM: Why is YOUR team uniquely positioned to solve this problem? Highlight relevant experience, domain expertise, and complementary skills.

7. THE ASK: Be clear about how much you're raising and what you'll do with it. Show how the money accelerates your path to the next milestone.

8. KEEP IT CONCISE: Respect the investor's time. Every sentence should earn its place. Cut the fluff.

9. TELL A STORY: Create a narrative arc - problem, solution, why now, why you. Stories are memorable.

10. SHOW AMBITION: Paint a vision of what success looks like at scale. Investors want to back big thinkers.

WHAT TO AVOID:
- Jargon and buzzwords without substance
- Vague claims without evidence
- Focusing too much on product features vs. customer value
- Being defensive about weaknesses
- Unrealistic projections without justification
- Burying the lead - get to the point quickly
`;

const server = http.createServer(async (req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    if (req.method === 'POST' && req.url === '/generate-pitch') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', async () => {
            try {
                const data = JSON.parse(body);
                const pitch = await generatePitch(data);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ pitch }));
            } catch (error) {
                console.error('Error:', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: error.message }));
            }
        });
    } else {
        res.writeHead(404);
        res.end('Not found');
    }
});

async function generatePitch(data) {
    const {
        scope, industry, theme, investment, cofounders, team_size,
        pitch_length, urgency, seriousness, use_analogy, use_anecdote,
        relate_investor, investor_expertise, idea_outline
    } = data;

    const paragraphCount = {
        '1 paragraph': 1,
        '2 paragraphs': 2,
        '3 paragraphs': 3,
        '5 paragraphs': 5,
        '2 pages (10 paragraphs)': 10
    }[pitch_length] || 3;

    console.log('Generating pitch with OpenAI...');
    console.log(`Industry: ${industry}, Theme: ${theme}`);

    // Step 1: Research phase - gather market insights
    console.log('Phase 1: Researching market and industry...');
    const researchPrompt = `You are a startup market research analyst. Research and provide detailed, current information about:

1. The ${industry} industry:
   - Current market size and projected growth
   - Key trends and developments
   - Major players and competitive landscape
   - Recent notable investments or exits

2. ${theme} technology:
   - Current state of the technology
   - Adoption trends and growth trajectory
   - Key companies and innovations
   - Future outlook

3. The intersection of ${industry} and ${theme}:
   - Opportunities and challenges
   - Success stories and case studies
   - Market gaps and unmet needs

${idea_outline ? `4. Specific context for this idea: ${idea_outline}` : ''}

Provide specific statistics, data points, and examples where possible. This research will be used to write a compelling investor pitch.`;

    let research = '';
    try {
        const researchResponse = await openai.chat.completions.create({
            model: 'gpt-4o',  // Using GPT-4o, change to 'gpt-4-turbo' or other if needed
            max_tokens: 4000,
            messages: [{ role: 'user', content: researchPrompt }]
        });
        research = researchResponse.choices[0].message.content;
        console.log('Research complete. Length:', research.length);
    } catch (err) {
        console.error('Research phase error:', err.message);
        research = `General market research for ${industry} and ${theme}. Unable to fetch live data.`;
    }

    // Step 2: Generate the pitch
    console.log('Phase 2: Generating pitch...');
    const pitchPrompt = `You are an expert startup pitch writer who has helped companies raise millions from top VCs. Generate a compelling investor pitch based on the research and inputs below.

=== YC PITCH PRINCIPLES (FOLLOW THESE CAREFULLY) ===
${YC_PITCH_PRINCIPLES}

=== MARKET RESEARCH ===
${research}

=== STARTUP DETAILS ===
- Scope: ${scope}
- Industry: ${industry}
- Technology/Theme: ${theme}
- Investment Ask: ${investment}
- Number of Co-founders: ${cofounders}
- Team Size: ${team_size}
- Problem Urgency: ${urgency}
- Problem Seriousness: ${seriousness}
- Founder's Idea Outline: ${idea_outline || 'Not provided'}

=== STYLE REQUIREMENTS ===
- Length: ${paragraphCount} paragraph(s)
- Use analogy: ${use_analogy}
- Use example/anecdote: ${use_anecdote}
- Relate to investor's expertise: ${relate_investor}
${investor_expertise ? `- Investor's expertise areas: ${investor_expertise}` : ''}

=== INSTRUCTIONS ===
Using the YC pitch principles above and incorporating the market research data, generate a pitch that:
1. Opens with a powerful hook that conveys urgency (use real statistics from the research)
2. Clearly articulates the problem and why it matters NOW
3. Explains the solution and unique value proposition
4. References market size and opportunity with specific numbers
5. Highlights why this team is uniquely positioned to win
6. Makes a clear investment ask with use of funds
7. Ends with a compelling vision of the future

Write the pitch now. Be specific, use real data from the research, make it compelling and memorable. Output ONLY the pitch itself - no meta-commentary, no headers, no explanations.`;

    try {
        const pitchResponse = await openai.chat.completions.create({
            model: 'gpt-4o',
            max_tokens: 8000,
            messages: [{ role: 'user', content: pitchPrompt }]
        });
        console.log('Pitch generated successfully.');
        return pitchResponse.choices[0].message.content;
    } catch (err) {
        console.error('Pitch generation error:', err.message);
        throw new Error('Failed to generate pitch: ' + err.message);
    }
}

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Pitch generator server running at http://localhost:${PORT}`);
    console.log('Using OpenAI API (make sure OPENAI_API_KEY is set)');
});
