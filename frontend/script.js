// ================================
// Get DOM elements
// ================================
const studentTable = document.getElementById("studentTable");
const nameInput = document.getElementById("name");
const rollInput = document.getElementById("roll");
const courseInput = document.getElementById("course");
const addBtn = document.getElementById("addStudent");

// Track edit state
let editingRoll = null;

// ================================
// FETCH STUDENTS (READ)
// ================================
function fetchStudents() {
    fetch("http://localhost:3000/students")
        .then(res => res.json())
        .then(data => renderTable(data))
        .catch(err => console.error("Fetch error:", err));
}

// ================================
// RENDER TABLE
// ================================
function renderTable(students) {
    studentTable.innerHTML = "";

    if (students.length === 0) {
    studentTable.innerHTML = `
        <tr>
            <td colspan="4" style="text-align:center; color:#777;">
                No students found. Add one to get started.
            </td>
        </tr>
    `;
    return;
    }


    students.forEach(student => {
        const row = document.createElement("tr");

        // Create Edit button
        const editBtn = document.createElement("button");
        editBtn.innerText = "Edit";
        editBtn.addEventListener("click", () => {
            nameInput.value = student.name;
            rollInput.value = student.roll;
            rollInput.disabled = true;
            courseInput.value = student.course;

            editingRoll = student.roll;
            addBtn.innerText = "Update Student";
        });

        // Create Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.innerText = "Delete";
        deleteBtn.addEventListener("click", () => {
            deleteStudent(student.roll);
        });

        row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.roll}</td>
            <td>${student.course}</td>
            <td></td>
        `;

        row.children[3].appendChild(editBtn);
        row.children[3].appendChild(deleteBtn);

        studentTable.appendChild(row);
    });
}

// ================================
// ADD / UPDATE STUDENT
// ================================
addBtn.addEventListener("click", () => {
    const name = nameInput.value.trim();
    const roll = rollInput.value.trim();
    const course = courseInput.value.trim();

    if (!name || !roll || !course) {
        alert("All fields are required");
        return;
    }

    // UPDATE MODE
    if (editingRoll) {
        fetch(`http://localhost:3000/students/${editingRoll}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, course })
        })
        .then(res => {
            if (!res.ok) {
                return res.json().then(err => { throw err; });
            }
            return res.json();
        })
        .then(() => {
            editingRoll = null;
            rollInput.disabled = false;
            addBtn.innerText = "Add Student";
            fetchStudents();
        })
        .catch(err => alert(err.message));
    }

    // ADD MODE
    else {
        fetch("http://localhost:3000/students", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, roll, course })
        })
        .then(res => {
            if (!res.ok) {
                return res.json().then(err => { throw err; });
            }
            return res.json();
        })
        .then(() => fetchStudents())
        .catch(err => alert(err.message));
    }

    // Clear inputs
    nameInput.value = "";
    rollInput.value = "";
    courseInput.value = "";
});

// ================================
// DELETE STUDENT
// ================================
function deleteStudent(roll) {
    fetch(`http://localhost:3000/students/${roll}`, {
        method: "DELETE"
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw err; });
        }
        return res.json();
    })
    .then(() => fetchStudents())
    .catch(err => alert(err.message));
}

// ================================
// ENTER KEY SUPPORT
// ================================
[nameInput, rollInput, courseInput].forEach(input => {
    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            addBtn.click();
        }
    });
});


// ================================
// INITIAL LOAD
// ================================
fetchStudents();