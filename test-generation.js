// Test script to verify content generation works
const fetch = require('node-fetch');

async function testGeneration() {
  try {
    console.log('Testing content generation...');
    
    // Test personas endpoint
    const personasRes = await fetch('http://localhost:5000/api/personas');
    const personas = await personasRes.json();
    console.log('Personas found:', personas.length);
    
    if (personas.length > 0) {
      const personaId = personas[0].id;
      console.log('Testing with persona:', personas[0].name);
      
      // Test generation
      const generateRes = await fetch('http://localhost:5000/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personaId: personaId,
          topic: 'AI productivity tips'
        })
      });
      
      const result = await generateRes.json();
      console.log('Generation result:', result);
      
      if (result.variations && result.variations.length > 0) {
        console.log('✅ Content generation working!');
        console.log('First variation:', result.variations[0].substring(0, 100) + '...');
      } else {
        console.log('❌ No variations generated');
      }
    } else {
      console.log('❌ No personas found');
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testGeneration();
