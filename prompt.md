
Technologies: Node.js/Express,  basic HTML/JS, any LLM API

Your task is to build a small, functional prototype of a personalized AI assistant.
it will:
1. Collect information from users
2. Train LLM
3. Generate personalized LLM output
4. Store user data locally
5. Use collected (synthetic) data to run a small model fine-tuning or adapter-training
step
6. Expose APIs + a minimal frontend

What you will Build.
A minimal prototype consisting of:
User Information Collection
A simple frontend form that collects such as but not limited to:
● Full Name
● Country of Origin
● Country of Residence
● Purpose (e.g., immigration help, relocation guidance, job search)
● Preferred Language
● Etc

This form sends data to the backend.

2. Personalized Response using an LLM tailored toward the information provided.
Using the collected user data, the backend should generate a personalized message. 
save user data locally in SQLite database

● Simple local storage folder
You can use Use mock data or synthetic examples.
Train an LLM
Train LLM Using the user data plus any additional information about the expected
output. Use the stored data to produce 5-10 synthetic training examples (trained data +
additional prompt = personalized answer).

 prompts for training the LLM
- Always address the user respectfully by name.
- Tailor responses to African diaspora experiences.
- Provide actionable steps, not generic advice.
- Write in a warm, supportive tone.
- Prefer simple, clear English.

Then perform the lightest and easiest one of the following Training options
● AWS Bedrock
● Mini LoRA adapter training on a small open-source model
● OpenAI fine-tuning API
● HuggingFace PEFT adapter training
● A mock “pseudo-training” script that shows your pipeline logic

The final system should support two models:
1. Base model
2. Trained/adapted model

use minimal Frontend styling and it should allow the following:
● A form to enter the user’s information
● A button to “Generate Personalized Response”
● A dropdown toggle:
	■ Base Model
	■ Trained Model
● A section to display the model’s response

working endpoints 
/collect
/generate
/train
/generate-trained
/health-servercheck

Completion Instructions
1. Provide a downloadable zipped folder for the solution

2. Include a README explaining:
■ Architecture
■ Model(s) used
■ Training approach
■ How to run backend & frontend
■ Improvement options over time