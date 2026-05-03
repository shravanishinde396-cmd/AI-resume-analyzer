import random

# A very basic static question bank. In a real scenario, this could use OpenAI/Gemini API
QUESTION_BANK = {
    "python": {
        "Beginner": ["What are the built-in data types in Python?", "Explain the difference between list and tuple."],
        "Intermediate": ["What are decorators in Python?", "How does memory management work in Python?"],
        "Advanced": ["Explain the Global Interpreter Lock (GIL).", "How would you optimize a slow Python script?"]
    },
    "java": {
        "Beginner": ["What is OOP?", "What is the difference between JDK, JRE, and JVM?"],
        "Intermediate": ["Explain the concept of garbage collection in Java.", "What are the differences between HashMap and HashTable?"],
        "Advanced": ["How does Java handle concurrency?", "Explain the Java Memory Model."]
    },
    "javascript": {
        "Beginner": ["What is the difference between let, const, and var?", "What are closures in JavaScript?"],
        "Intermediate": ["Explain the event loop.", "What is hoisting?"],
        "Advanced": ["How does prototypal inheritance work?", "Explain how promises work under the hood."]
    },
    "react": {
        "Beginner": ["What is JSX?", "Explain the virtual DOM."],
        "Intermediate": ["What are React Hooks?", "Explain useEffect."],
        "Advanced": ["How does React handle reconciliation?", "What are higher-order components?"]
    },
    "sql": {
        "Beginner": ["What is a primary key?", "What is a JOIN in SQL?"],
        "Intermediate": ["What is the difference between INNER JOIN and LEFT JOIN?", "Explain database normalization."],
        "Advanced": ["How do database indexes work?", "What are ACID properties?"]
    },
    "hr": {
        "Beginner": ["Tell me about yourself.", "Why do you want to work here?"],
        "Intermediate": ["Describe a time you faced a conflict at work.", "Where do you see yourself in 5 years?"],
        "Advanced": ["How do you handle high-pressure situations?", "Describe a time you failed and what you learned."]
    },
    "aptitude": {
        "Beginner": ["If you buy a pen for $5 and sell it for $10, what is the profit percentage?", "Solve: 15 + 25 * 2"],
        "Intermediate": ["A train 120m long passes a pole in 10 seconds. Find the speed of the train.", "If A and B can do a piece of work in 15 days, and B alone in 20 days, how long does A take?"],
        "Advanced": ["Probability of getting a sum of 9 when rolling two dice?", "A container has 40L of milk. 4L is removed and replaced by water. This is repeated 2 more times. How much milk is left?"]
    }
}

def generate_interview_questions(skills, difficulty="Intermediate"):
    questions = {
        "technical": [],
        "hr": [],
        "aptitude": []
    }
    
    # Get technical questions based on skills
    skill_lower_list = [s.lower() for s in skills]
    
    # Try to find questions for extracted skills
    for skill in skill_lower_list:
        if skill in QUESTION_BANK:
            questions["technical"].extend(QUESTION_BANK[skill].get(difficulty, QUESTION_BANK[skill]["Beginner"]))
            
    # If no specific skill questions found, provide some generic ones
    if not questions["technical"]:
        questions["technical"] = [
            f"Can you explain your experience with {skills[0] if skills else 'your relevant skills'}?",
            "What is the most complex technical problem you've solved recently?",
            "How do you stay updated with new technologies?"
        ]
        
    # Limit to 5 technical questions to avoid overwhelming
    if len(questions["technical"]) > 5:
        questions["technical"] = random.sample(questions["technical"], 5)
        
    # Get HR questions
    hr_pool = QUESTION_BANK["hr"].get(difficulty, QUESTION_BANK["hr"]["Beginner"])
    questions["hr"] = random.sample(hr_pool, min(2, len(hr_pool)))
    
    # Get Aptitude questions
    apt_pool = QUESTION_BANK["aptitude"].get(difficulty, QUESTION_BANK["aptitude"]["Beginner"])
    questions["aptitude"] = random.sample(apt_pool, min(2, len(apt_pool)))
    
    return questions
