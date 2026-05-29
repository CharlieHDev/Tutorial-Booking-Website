let inputData = "";

const filters = document.getElementsByClassName("filters")[0];
var dropdowns = filters.querySelectorAll("select");

const registerSubmit = document.getElementById("register-form");
const loginSubmit = document.getElementById("login-form");
const meetingSubmit = document.getElementById("booking-form");
const userlist = document.getElementsByClassName("user-list")[0];
let usercardwidget = document.getElementById("user-card-widget");
let usercardwidgetfilters = usercardwidget.getElementsByClassName("user-filters")[0];

const loginButton = document.getElementsByTagName("nav")[0].getElementsByTagName("button")[0];
const signUpButton = document.getElementsByTagName("nav")[0].getElementsByTagName("button")[1];
const bookingButton = document.getElementsByTagName("nav")[0].getElementsByTagName("button")[2];
const logOutButton = document.getElementsByTagName("nav")[0].getElementsByTagName("button")[3];
const getStarted = document.getElementById("get-started");
const myBookings = document.getElementById("my-bookings");

let role = "Staff";


// || Submit Register Form

async function registerSubmitted(event) {
    event.preventDefault();
    if (document.getElementById("register-email").value === "" || document.getElementById("register-password").value === "") {
        document.getElementById("incorrect-register").innerText = "Missing Data.";
        document.getElementById("incorrect-register").style.display = "block";
    } else {
        let dataset = {
            role: role,
            name: document.getElementById("name").value,
            personalid: document.getElementById("ID").value,
            email: document.getElementById("register-email").value,
            password: document.getElementById("register-password").value
        };

        const response = await fetch("/register", {
            method: 'POST',
            body: JSON.stringify(dataset),
            headers: {
                "Content-Type": "application/json"
            }
        })
        const data = await response.json();
        console.log(data);
        if (data === true) {
            document.getElementById("register").style.display = "none";
            document.getElementById("backdrop").style.display = "none";
        } else {
            document.getElementById("incorrect-register").innerText = "An account with this email already exists.";
            document.getElementById("incorrect-register").style.display = "block";
        }
    }
}


// || Submit Login Form

async function loginSubmitted(event) {
    event.preventDefault();
    if (document.getElementById("login-email").value === "" || document.getElementById("login-password").value === "") {
        document.getElementById("incorrect-login").innerText = "Missing Data.";
        document.getElementById("incorrect-login").style.display = "block";
    } else {
        let dataset = {
            role: role,
            email: document.getElementById("login-email").value,
            password: document.getElementById("login-password").value
        };

        const response = await fetch("/login", {
            method: 'POST',
            body: JSON.stringify(dataset),
            headers: {
                "Content-Type": "application/json"
            }
        })
        const data = await response.json();
        console.log(data);
        if (data[0] === "true") {
            loggedIn(loginButton, signUpButton, bookingButton, logOutButton, getStarted, myBookings);

            sessionStorage.setItem("email", dataset["email"]);
            sessionStorage.setItem("ID", data[1]);

            document.getElementById("login").style.display = "none";
            document.getElementById("backdrop").style.display = "none";
            document.getElementById("login-email").value = ""
            document.getElementById("login-password").value = ""

            getMeetings(sessionStorage.getItem("ID"));
        } else {
            document.getElementById("incorrect-login").innerText = "Incorrect email/password.";
            document.getElementById("incorrect-login").style.display = "block";
        }
    }
}


// || Open register/login widgets

function openRegister() {
    document.getElementById("register").style.display = "flex";
    document.getElementById("backdrop").style.display = "block";
}

function openLogin() {
    document.getElementById("login").style.display = "flex";
    document.getElementById("backdrop").style.display = "block";
}


// || Open User Card Widget

async function openUser(event) {
    let buttonParent = event.target.parentElement;
    let userCardInfo = buttonParent.getElementsByClassName("user-info")[0];
    let dataset = {
        name: userCardInfo.getElementsByTagName("h2")[0].innerText
    };
    const response = await fetch("/individual-card", {
        method: 'POST',
        body: JSON.stringify(dataset),
        headers: {
            "Content-Type": "application/json"
        }
    })
    const data = await response.json();
    console.log(data);
    let userData = data["Items"][0];
    let filters = [];
    let fetchedName = userData["Name"]["S"];
    usercardwidget.getElementsByTagName("h2")[0].innerHTML = `Hello I'm,<br>${fetchedName}`;
    usercardwidgetfilters.innerHTML = "";
    filters[0] = document.createElement('p');
    filters[0].innerText = userData["Role"]["S"];
    usercardwidgetfilters.appendChild(filters[0]);
    for (let i = 1; i < userData["Filters"]["SS"].length + 1; i++) {
        filters[i] = document.createElement('p');
        filters[i].innerText = userData["Filters"]["SS"][i - 1];
        usercardwidgetfilters.appendChild(filters[i]);
    }
    document.getElementById("user-info-widget").style.display = "flex";
    document.getElementById("backdrop").style.display = "block";
}


// || Close Widgets

function closeWidget(clicked) {
    clicked.parentElement.style.display = "none";
    document.getElementById("backdrop").style.display = "none";

}


// || Account Handling - Role Slider Style Changer

function addListeners(studentButton, staffButton) {
    studentButton.addEventListener("click", () => {
        role = "Student";
        studentButton.style.backgroundColor = "var(--thirdColour)";
        studentButton.style.color = "var(--fifthColour)";
        staffButton.style.backgroundColor = "var(--fourthColor)";
        staffButton.style.color = "var(--primaryColour)";
    })
    staffButton.addEventListener("click", () => {
        role = "Staff";
        staffButton.style.backgroundColor = "var(--thirdColour)";
        staffButton.style.color = "var(--fifthColour)";
        studentButton.style.backgroundColor = "var(--fourthColor)";
        studentButton.style.color = "var(--primaryColour)";
    })
}


// || Login/Log Out Functions

function loggedIn(loginButton, signUpButton, bookingButton, logOutButton, getStarted, myBookings) {
    loginButton.style.display = "none";
    signUpButton.style.display = "none";
    bookingButton.style.display = "block";
    logOutButton.style.display = "block";
    getStarted.style.display = "none";
    myBookings.style.display = "flex";
    document.getElementById("no-users").style.display = "none";
    getUserCards();
}

function logOut() {
    loginButton.style.display = "block";
    signUpButton.style.display = "block";
    bookingButton.style.display = "none";
    logOutButton.style.display = "none";
    getStarted.style.display = "flex";
    myBookings.style.display = "none";
    myBookings.innerHTML = "";
    let meetingsHeader = document.createElement('h2');
    meetingsHeader.innerText = "Upcoming Meetings";
    myBookings.appendChild(meetingsHeader);
    sessionStorage.setItem("email", "");
    sessionStorage.setItem("ID", "");
    document.getElementById("no-users").style.display = "none";
    document.getElementsByClassName("user-list")[0].innerHTML = "";
    document.getElementById("no-users").style.display = "block";
}


// || Dynamic Import of User Cards

async function getUserCards() {
    const response = await fetch("/cards");
    const data = await response.json();
    console.log(data);
    let users = data["Items"];
    let elements = [];
    let filters = [];
    for (let i = 0; i < data["Count"]; i++) {
        if (users[i]["Email"]["S"] !== sessionStorage.getItem("email")) {
            elements[0] = document.createElement('section');
            elements[0].className = "user-card shadow";
            elements[1] = document.createElement('img');
            elements[1].src = "assets/man.webp";
            elements[1].alt = "";
            elements[2] = document.createElement('section');
            elements[2].className = "user-info";
            elements[3] = document.createElement('h2');
            elements[3].innerText = users[i]["Name"]["S"];
            elements[4] = document.createElement('section');
            elements[4].className = "user-filters";
            filters[0] = document.createElement('p');
            filters[0].innerText = users[i]["Role"]["S"];
            elements[4].appendChild(filters[0]);
            for (let j = 1; j < users[i]["Filters"]["SS"].length + 1; j++) {
                filters[j] = document.createElement('p');
                filters[j].innerText = users[i]["Filters"]["SS"][j - 1];
                elements[4].appendChild(filters[j]);
            }
            elements[5] = document.createElement('button');
            elements[5].innerText = "Let's Talk";
            elements[5].type = "button";
            elements[5].className = "heavy-button";
            elements[5].addEventListener('click', function (event) {
                openUser(event);
            });

            elements[2].appendChild(elements[3]);
            elements[2].appendChild(elements[4]);
            elements[0].appendChild(elements[1]);
            elements[0].appendChild(elements[2]);
            elements[0].appendChild(elements[5]);

            userlist.appendChild(elements[0]);
        }
    }
}


// || User Card Filters - Dropdown Form Listeners

dropdowns.forEach(function (dropdown) {
    dropdown.addEventListener("change", function () {
        const parents = userlist.querySelectorAll(".user-filters");
        parents.forEach(parent => {
            let include = true;
            const filterlist = parent.getElementsByTagName("p");
            dropdowns.forEach(dropdown2 => {
                let match = false;
                console.log(dropdown2.value);
                if (dropdown2.value !== "any") {
                    Array.from(filterlist).forEach(filter => {
                        if (filter.innerText === dropdown2.value && include === true) {
                            match = true;
                        }
                    });
                    if (match === false) {
                        include = false;
                    }
                }
            });
            if (include === false) {
                parent.parentElement.parentElement.style.display = "none";
            } else {
                parent.parentElement.parentElement.style.display = "flex";
            }
        });
    });
});


// || Get all meetings containing user ID.

async function getMeetings(userId) {
    let dataset = {
        id: userId
    };
    const response = await fetch("/all-meetings", {
        method: 'POST',
        body: JSON.stringify(dataset),
        headers: {
            "Content-Type": "application/json"
        }
    })
    const data = await response.json();
    console.log("Data 1");
    console.log(data);
    if (data["Count"] !== 0) {
        let bookings = data["Items"];
        let elements = [];
        let attendeeID = (data["Items"][0]["Attendees"]["SS"][0] === sessionStorage.getItem("ID")) ? data["Items"][0]["Attendees"]["SS"][1] : data["Items"][0]["Attendees"]["SS"][0];
        let dataset2 = {
            id: attendeeID
        };
        const response2 = await fetch("/user-from-id", {
            method: 'POST',
            body: JSON.stringify(dataset2),
            headers: {
                "Content-Type": "application/json"
            }
        })
        const data2 = await response2.json();
        console.log("Data 2");
        console.log(data2);
        let userData = data2["Items"][0];


        elements[0] = document.createElement('section');
        elements[0].id = 'upcoming-meeting';
        elements[1] = document.createElement('img');
        elements[1].src = "assets/man.webp";
        elements[1].alt = "";
        elements[2] = document.createElement('section');
        elements[2].id = 'upcoming-meeting-info';
        elements[3] = document.createElement('h3');
        elements[3].innerText = userData["Name"]["S"];
        elements[4] = document.createElement('p');
        elements[4].innerText = bookings[0]["DateTime"]["S"];
        elements[5] = document.createElement('button');
        elements[5].type = "button";
        elements[5].className = "heavy-button";
        elements[5].innerText = "View Meeting";
        elements[5].addEventListener('click', function (event) {
            openMeeting(bookings[0]["ID"]["S"]);
        });
        elements[2].appendChild(elements[3]);
        elements[2].appendChild(elements[4]);
        elements[2].appendChild(elements[5]);

        elements[0].appendChild(elements[1]);
        elements[0].appendChild(elements[2]);

        document.getElementById("my-bookings").appendChild(elements[0]);
        document.getElementById("no-bookings").style.display = "none";
    } else {
        document.getElementById("no-bookings").style.display = "block";
    }
}


// || Open meeting widget.

async function openMeeting(bookingID) {
    console.log(bookingID);
    let dataset = {
        id: bookingID
    };
    const response = await fetch("/individual-meeting", {
        method: 'POST',
        body: JSON.stringify(dataset),
        headers: {
            "Content-Type": "application/json"
        }
    })
    const data = await response.json();
    console.log(data);
    let booking = data["Items"][0];

    let attendeeID = (booking["Attendees"]["SS"][0] === sessionStorage.getItem("ID")) ? booking["Attendees"]["SS"][1] : booking["Attendees"]["SS"][0];

    let dataset2 = {
        id: attendeeID
    };
    const response2 = await fetch("/user-from-id", {
        method: 'POST',
        body: JSON.stringify(dataset2),
        headers: {
            "Content-Type": "application/json"
        }
    })
    const data2 = await response2.json();
    console.log("Data 2");
    console.log(data2);
    let userData = data2["Items"][0];

    let meetingWidget = document.getElementById("meeting-info-widget");
    meetingWidget.getElementsByTagName("h1")[0].innerText = `Meeting with, ${userData["Name"]["S"]}`;
    meetingWidget.getElementsByTagName("p")[0].innerText = booking["DateTime"]["S"];
    meetingWidget.getElementsByClassName("quote")[0].innerText = `"${booking["Description"]["S"]}"`;
    document.getElementById("cancel-meeting").onclick = function () {
        cancelMeeting(bookingID);
    };

    meetingWidget.style.display = "grid";
    document.getElementById("backdrop").style.display = "block";
}


// || Create a meeting via user widget.

async function createMeeting(event) {
    event.preventDefault();
    let userCard = event.target.parentElement;
    let userCardInfo = userCard.getElementsByTagName("h2")[0];
    let dataset = {
        name: userCardInfo.innerText.substring(11)
    };
    console.log(userCardInfo.innerText.substring(11));
    const response = await fetch("/individual-card", {
        method: 'POST',
        body: JSON.stringify(dataset),
        headers: {
            "Content-Type": "application/json"
        }
    })
    const data = await response.json();
    console.log(data);
    let userData = data["Items"][0];

    let meetingAttendees = [
        sessionStorage.getItem("ID"),
        userData["ID"]["S"]
    ]
    let dataset2 = {
        description: document.getElementById("description").value,
        datetime: document.getElementById("datetime").value,
        attendees: meetingAttendees
    };

    const response2 = await fetch("/create-meeting", {
        method: 'POST',
        body: JSON.stringify(dataset2),
        headers: {
            "Content-Type": "application/json"
        }
    })
    const data2 = await response2.json();
    console.log(data2);
    if (data2 === true) {
        document.getElementById("user-info-widget").style.display = "none";
        document.getElementById("backdrop").style.display = "none";
    } else {
        document.getElementById("incorrect-booking").innerText = "Availability clashes have occured.";
        document.getElementById("incorrect-booking").style.display = "block";
    }
}


// || Remove meeting from database via meeting widget.

async function cancelMeeting(bookingID) {
    let dataset = {
        id: bookingID
    };
    const response = await fetch("/cancel-meeting", {
        method: 'POST',
        body: JSON.stringify(dataset),
        headers: {
            "Content-Type": "application/json"
        }
    })
    const data = await response.json();
    console.log(data);
    if (data === true) {
        document.getElementById('meeting-info-widget').style.display = "none";
        document.getElementById("backdrop").style.display = "none";
    }
}

// || Listeners for staff/student sliders.

addListeners(document.getElementById("student-button-register"), document.getElementById("staff-button-register"));
addListeners(document.getElementById("student-button-login"), document.getElementById("staff-button-login"));


// || Add listeners for submitting login/register

registerSubmit.addEventListener('submit', registerSubmitted);
loginSubmit.addEventListener('submit', loginSubmitted);
meetingSubmit.addEventListener('submit', createMeeting);


// || Get all user cards function run

if (sessionStorage.getItem("email") === "") {
    document.getElementById("no-users").style.display = "block";
} else if (sessionStorage.getItem("email") !== "" && document.getElementsByClassName("user-list").innerHTML === "") {
    document.getElementById("no-users").style.display = "none";
    getUserCards();
}

if (sessionStorage.getItem("ID") != "") {
    getMeetings(sessionStorage.getItem("ID"));
}

// || Check if user has logged in during their session.

if (sessionStorage.getItem("email") != "") {
    loggedIn(loginButton, signUpButton, bookingButton, logOutButton, getStarted, myBookings);
    console.log("Success.");
    console.log(sessionStorage.getItem("email"));
}