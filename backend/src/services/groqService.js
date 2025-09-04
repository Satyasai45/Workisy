const Groq = require('groq-sdk');

class GroqService {
  constructor() {
    this.groq = new Groq({
      apiKey: process.env.GROQ_API_KEY || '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'
    });
  }

  /**
   * Generate job search results using AI
   * @param {string} query - The search query
   * @param {object} filters - Search filters
   * @returns {Array} Array of job objects
   */
  async generateJobSearchResults(query, filters = {}) {
    try {
      console.log('🤖 Generating AI job search results for:', query);
      
      const prompt = this.buildJobSearchPrompt(query, filters);
      
      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: "system",
                         content: `You are an expert job search AI that generates realistic job listings based on user queries. 
             You understand job markets worldwide and can create diverse, relevant job opportunities.
             
             CRITICAL: You must return ONLY valid JSON. Do not use markdown code blocks, do not add any text before or after the JSON.
             
             Return a JSON object with this exact structure:
             {
               "jobs": [
                 {
                   "id": "unique-id",
                   "title": "Job Title",
                   "company": "Company Name",
                   "location": "City, Country",
                   "description": "Detailed job description",
                   "requirements": ["requirement1", "requirement2"],
                   "salary": "Salary range",
                   "jobType": "Full-time",
                   "experienceLevel": "Mid",
                   "workMode": "Remote",
                   "postedDate": "2024-01-15",
                   "logo": "https://ui-avatars.com/api/?name=Company&background=random&color=fff&size=100",
                   "benefits": ["benefit1", "benefit2"],
                   "skills": ["skill1", "skill2"]
                 }
               ]
             }
             
             Generate 8-12 diverse, realistic jobs that match the query. Return ONLY the JSON object.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
                          model: "llama-3.1-8b-instant",
         temperature: 0.7,
         max_tokens: 4000
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from Groq API');
      }

      console.log('Raw AI Response:', response);

      // Try to extract JSON from the response
      let jsonResponse = response;
      
      // Remove markdown code blocks
      const jsonMatch = response.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
      if (jsonMatch) {
        jsonResponse = jsonMatch[1];
      }
      
      // Find the first { and last } to extract JSON
      const firstBrace = jsonResponse.indexOf('{');
      const lastBrace = jsonResponse.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        jsonResponse = jsonResponse.substring(firstBrace, lastBrace + 1);
      }

      // Clean up any remaining markdown or extra text
      jsonResponse = jsonResponse.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();

      console.log('Cleaned JSON Response:', jsonResponse);

      const parsedResponse = JSON.parse(jsonResponse);
      const jobs = parsedResponse.jobs || parsedResponse.data || [];

      console.log(`✅ Generated ${jobs.length} AI jobs`);
      return jobs;

    } catch (error) {
      console.error('❌ Groq API Error:', error);
      throw new Error(`AI job generation failed: ${error.message}`);
    }
  }

  /**
   * Generate job recommendations based on user profile
   * @param {object} userProfile - User profile data
   * @param {object} resumeData - Resume data (optional)
   * @returns {Array} Array of recommended job objects
   */
  async generateJobRecommendations(userProfile, resumeData = null) {
    try {
      console.log('🤖 Generating AI job recommendations for user profile');
      
      const prompt = this.buildRecommendationPrompt(userProfile, resumeData);
      
      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: `You are an expert career advisor AI that provides personalized job recommendations.
            Analyze the user's profile and suggest relevant job opportunities that match their skills, experience, and career goals.
            
            Return a JSON object with a "jobs" array containing 6-10 personalized job recommendations.
            Each job should be tailored to the user's profile and include all required fields.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
                          model: "llama-3.1-8b-instant",
         temperature: 0.6,
         max_tokens: 4000
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from Groq API');
      }

      // Try to extract JSON from the response
      let jsonResponse = response;
      
      // Remove markdown code blocks
      const jsonMatch = response.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
      if (jsonMatch) {
        jsonResponse = jsonMatch[1];
      }
      
      // Find the first { and last } to extract JSON
      const firstBrace = jsonResponse.indexOf('{');
      const lastBrace = jsonResponse.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        jsonResponse = jsonResponse.substring(firstBrace, lastBrace + 1);
      }

      // Clean up any remaining markdown or extra text
      jsonResponse = jsonResponse.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();

      const parsedResponse = JSON.parse(jsonResponse);
      const jobs = parsedResponse.jobs || parsedResponse.data || [];

      console.log(`✅ Generated ${jobs.length} AI recommendations`);
      return jobs;

    } catch (error) {
      console.error('❌ Groq Recommendations Error:', error);
      throw new Error(`AI recommendations failed: ${error.message}`);
    }
  }

  /**
   * Enhance existing job data with AI insights
   * @param {object} job - Original job data
   * @returns {object} Enhanced job data
   */
  async enhanceJobData(job) {
    try {
      console.log('🤖 Enhancing job data with AI insights');
      
      const prompt = `Enhance this job listing with additional insights and information:

Original Job:
- Title: ${job.title}
- Company: ${job.company}
- Location: ${job.location}
- Description: ${job.description}
- Requirements: ${job.requirements}

Please provide enhanced information including:
- Improved job description
- Additional requirements
- Career growth opportunities
- Company culture insights
- Salary insights
- Skills assessment
- Application tips

Return as JSON with enhanced fields.`;

      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: `You are an expert job market analyst. Enhance job listings with valuable insights,
            career advice, and market information to help job seekers make informed decisions.
            
            Return a JSON object with enhanced job information.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
                          model: "llama-3.1-8b-instant",
         temperature: 0.5,
         max_tokens: 2000
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from Groq API');
      }

      const enhancedData = JSON.parse(response);
      console.log('✅ Enhanced job data with AI insights');
      
      return {
        ...job,
        ...enhancedData,
        enhancedAt: new Date().toISOString()
      };

    } catch (error) {
      console.error('❌ Groq Enhancement Error:', error);
      throw new Error(`AI enhancement failed: ${error.message}`);
    }
  }

  /**
   * Generate search suggestions based on query
   * @param {string} query - The search query
   * @returns {Array} Array of search suggestions
   */
  async generateSearchSuggestions(query) {
    try {
      console.log('🤖 Generating search suggestions for:', query);
      
      const prompt = `Generate 5-8 relevant search suggestions for the job search query: "${query}"

Consider:
- Related job titles
- Alternative skill combinations
- Different experience levels
- Popular locations
- Industry variations

Return as JSON with a "suggestions" array.`;

      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: `You are a job search expert. Generate relevant search suggestions that help users
            find better job opportunities. Consider synonyms, related roles, and alternative search terms.
            
            Return a JSON object with a "suggestions" array of strings.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
                          model: "llama-3.1-8b-instant",
         temperature: 0.7,
         max_tokens: 1000
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from Groq API');
      }

      // Try to extract JSON from the response
      let jsonResponse = response;
      
      // Remove markdown code blocks
      const jsonMatch = response.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
      if (jsonMatch) {
        jsonResponse = jsonMatch[1];
      }
      
      // Find the first { and last } to extract JSON
      const firstBrace = jsonResponse.indexOf('{');
      const lastBrace = jsonResponse.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        jsonResponse = jsonResponse.substring(firstBrace, lastBrace + 1);
      }

      // Clean up any remaining markdown or extra text
      jsonResponse = jsonResponse.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();

      const parsedResponse = JSON.parse(jsonResponse);
      const suggestions = parsedResponse.suggestions || [];

      console.log(`✅ Generated ${suggestions.length} search suggestions`);
      return suggestions;

    } catch (error) {
      console.error('❌ Groq Suggestions Error:', error);
      return []; // Return empty array on error
    }
  }

  /**
   * Build job search prompt
   * @param {string} query - Search query
   * @param {object} filters - Search filters
   * @returns {string} Formatted prompt
   */
  buildJobSearchPrompt(query, filters) {
    let prompt = `Generate diverse, realistic job listings for the search query: "${query}"`;

    if (filters.jobType) {
      prompt += `\nJob Type: ${Array.isArray(filters.jobType) ? filters.jobType.join(', ') : filters.jobType}`;
    }

    if (filters.experienceLevel) {
      prompt += `\nExperience Level: ${filters.experienceLevel}`;
    }

    if (filters.workMode) {
      prompt += `\nWork Mode: ${filters.workMode}`;
    }

    if (filters.location) {
      prompt += `\nLocation: ${filters.location}`;
    }

    if (filters.salary) {
      prompt += `\nSalary Range: ${filters.salary}`;
    }

    if (filters.skills && filters.skills.length > 0) {
      prompt += `\nRequired Skills: ${filters.skills.join(', ')}`;
    }

    prompt += `\n\nGenerate 8-12 diverse job opportunities that match these criteria. Include jobs from different companies, locations, and experience levels. Make them realistic and appealing to job seekers.`;

    return prompt;
  }

  /**
   * Build recommendation prompt
   * @param {object} userProfile - User profile
   * @param {object} resumeData - Resume data
   * @returns {string} Formatted prompt
   */
  buildRecommendationPrompt(userProfile, resumeData) {
    let prompt = `Generate personalized job recommendations based on this user profile:\n\n`;

    if (userProfile.skills && userProfile.skills.length > 0) {
      prompt += `Skills: ${userProfile.skills.join(', ')}\n`;
    }

    if (userProfile.experience) {
      prompt += `Experience: ${userProfile.experience}\n`;
    }

    if (userProfile.education) {
      prompt += `Education: ${userProfile.education}\n`;
    }

    if (userProfile.preferredLocation) {
      prompt += `Preferred Location: ${userProfile.preferredLocation}\n`;
    }

    if (userProfile.jobType) {
      prompt += `Preferred Job Type: ${userProfile.jobType}\n`;
    }

    if (userProfile.salaryExpectation) {
      prompt += `Salary Expectation: ${userProfile.salaryExpectation}\n`;
    }

    if (resumeData) {
      prompt += `\nResume Summary: ${resumeData.summary || 'Available'}\n`;
    }

    prompt += `\nGenerate 6-10 personalized job recommendations that match this profile. Consider career growth opportunities and skill development.`;

    return prompt;
  }
}

module.exports = new GroqService();
