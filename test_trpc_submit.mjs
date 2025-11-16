import fetch from 'node-fetch';

const url = 'http://localhost:3000/api/trpc/questions.submit';
const payload = {
  question: "What are the ethical considerations for AI deployment?",
  industry: "Others"
};

try {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  
  const text = await response.text();
  console.log('Status:', response.status);
  console.log('Response:', text);
} catch (error) {
  console.error('Error:', error);
}
