let studyContent = "";
let quizQuestions = [];

// Read uploaded TXT file
document.getElementById("fileInput").addEventListener("change", function () {
    const file = this.files[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".txt")) {
        document.getElementById("status").textContent =
            "Please upload a TXT file in this beginner version.";
        this.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
        document.getElementById("studyText").value =
            event.target.result;

        document.getElementById("status").textContent =
            "TXT file loaded successfully!";
    };

    reader.onerror = function () {
        document.getElementById("status").textContent =
            "Unable to read this file.";
    };

    reader.readAsText(file);
});

// Divide content into sentences
function getSentences(text) {
    return text
        .replace(/\s+/g, " ")
        .split(/[.!?]+/)
        .map(sentence => sentence.trim())
        .filter(sentence => sentence.length > 15);
}

// Generate study material
function generateStudyMaterial() {

    const text = document.getElementById("studyText").value.trim();
    const youtube = document.getElementById("youtubeLink").value.trim();
    const status = document.getElementById("status");

    if (!text) {
        status.textContent =
            youtube
            ? "YouTube link received. Paste the video transcript or notes to generate resources."
            : "Please enter your study material first!";
        return;
    }

    if (text.length < 30) {
        status.textContent =
            "Please enter a little more study content.";
        return;
    }

    studyContent = text;

    const sentences = getSentences(text);

    if (sentences.length === 0) {
        status.textContent =
            "Please enter complete sentences in your study material.";
        return;
    }

    generateNotes(sentences);
    generateFlashcards(sentences);
    generateQuiz(sentences);

    document.getElementById("results").classList.remove("hidden");

    status.textContent =
        "Study material generated successfully!";

    document.getElementById("results").scrollIntoView({
        behavior: "smooth"
    });
}

// Generate notes
function generateNotes(sentences) {

    const output = document.getElementById("notesOutput");

    output.innerHTML = "";

    const heading = document.createElement("h4");
    heading.textContent = "Important Study Points";
    output.appendChild(heading);

    sentences.forEach((sentence, index) => {

        const item = document.createElement("div");
        item.className = "note-item";

        item.textContent = (index + 1) + ". " + sentence + ".";

        output.appendChild(item);
    });
}

// Generate flashcards
function generateFlashcards(sentences) {

    const output = document.getElementById("flashcardsOutput");

    output.innerHTML = "";

    const selected = sentences.slice(0, 10);

    selected.forEach((sentence, index) => {

        const card = document.createElement("div");
        card.className = "flashcard";

        const question = document.createElement("strong");
        question.textContent =
            "Card " + (index + 1) + ": What is an important point?";

        const answer = document.createElement("div");
        answer.className = "flash-answer";
        answer.textContent = sentence + ".";

        card.appendChild(question);
        card.appendChild(answer);

        card.addEventListener("click", function () {
            card.classList.toggle("show");
        });

        output.appendChild(card);
    });
}

// Generate MCQ quiz
function generateQuiz(sentences) {

    const output = document.getElementById("quizOutput");

    output.innerHTML = "";
    quizQuestions = [];

    const selected = sentences.slice(0, 5);

    selected.forEach((sentence, index) => {

        const wrongAnswers = sentences
            .filter(item => item !== sentence)
            .slice(0, 3);

        const options = [sentence, ...wrongAnswers];

        // Shuffle options
        options.sort(() => Math.random() - 0.5);

        quizQuestions.push({
            question: "Which statement is included in your study material?",
            options: options,
            answer: sentence
        });

        const questionDiv = document.createElement("div");
        questionDiv.className = "question";

        const title = document.createElement("p");
        title.textContent = (index + 1) + ". " +
            quizQuestions[index].question;

        questionDiv.appendChild(title);

        options.forEach((option, optionIndex) => {

            const label = document.createElement("label");
            label.className = "quiz-option";

            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = "question" + index;
            radio.value = optionIndex;

            label.appendChild(radio);
            label.appendChild(
                document.createTextNode(option + ".")
            );

            questionDiv.appendChild(label);
        });

        const feedback = document.createElement("div");
        feedback.className = "quiz-feedback";
        feedback.id = "feedback" + index;

        questionDiv.appendChild(feedback);
        output.appendChild(questionDiv);
    });

    const submit = document.createElement("button");
    submit.className = "main-btn";
    submit.textContent = "Submit Quiz";
    submit.onclick = checkQuiz;

    output.appendChild(submit);

    const score = document.createElement("h3");
    score.id = "quizScore";
    score.style.marginTop = "20px";

    output.appendChild(score);
}

// Check quiz answers
function checkQuiz() {

    let score = 0;

    quizQuestions.forEach((question, index) => {

        const selected = document.querySelector(
            'input[name="question' + index + '"]:checked'
        );

        const feedback = document.getElementById(
            "feedback" + index
        );

        if (!selected) {
            feedback.textContent = "Please select an answer.";
            feedback.style.color = "#d97706";
            return;
        }

        const selectedAnswer =
            question.options[Number(selected.value)];

        if (selectedAnswer === question.answer) {
            score++;
            feedback.textContent = "Correct answer!";
            feedback.style.color = "green";
        } else {
            feedback.textContent =
                "Correct answer: " + question.answer;
            feedback.style.color = "red";
        }
    });

    const allAnswered = quizQuestions.every((question, index) =>
        document.querySelector(
            'input[name="question' + index + '"]:checked'
        )
    );

    if (allAnswered) {
        document.getElementById("quizScore").textContent =
            "Your Score: " + score + " / " + quizQuestions.length;
    } else {
        document.getElementById("quizScore").textContent =
            "Please answer all questions.";
    }
}

// Add chat message
function addChatMessage(message, className) {

    const chat = document.getElementById("chatMessages");

    const paragraph = document.createElement("p");
    paragraph.className = className;
    paragraph.textContent = message;

    chat.appendChild(paragraph);
    chat.scrollTop = chat.scrollHeight;
}

// Study assistant chat
function askQuestion() {

    const input = document.getElementById("chatInput");
    const question = input.value.trim();

    if (!question) return;

    if (!studyContent) {
        addChatMessage(
            "Please generate study material first.",
            "bot-message"
        );
        return;
    }

    addChatMessage(question, "user-message");

    input.value = "";

    const sentences = getSentences(studyContent);

    const words = question.toLowerCase()
        .replace(/[^a-z0-9 ]/g, "")
        .split(/\s+/)
        .filter(word => word.length > 2);

    const matches = sentences.map(sentence => {

        const lower = sentence.toLowerCase();

        const score = words.filter(word =>
            lower.includes(word)
        ).length;

        return { sentence, score };
    });

    matches.sort((a, b) => b.score - a.score);

    const bestMatch = matches[0];

    let answer;

    if (!bestMatch || bestMatch.score === 0) {
        answer =
            "I could not find a matching answer in your study material. Try asking with different keywords.";
    } else {
        answer =
            "According to your study material: " +
            bestMatch.sentence + ".";
    }

    addChatMessage(answer, "bot-message");
}

// Send chat message using Enter key
document.getElementById("chatInput")
    .addEventListener("keydown", function (event) {

        if (event.key === "Enter") {
            askQuestion();
        }
    });