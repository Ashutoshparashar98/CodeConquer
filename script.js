document.addEventListener('DOMContentLoaded', function() {
  
    const searchButton = document.getElementById("search-button");
    const usernameInput = document.getElementById("user-input");
    const statsContainer = document.querySelector(".stats-container");
    const easyprogresscircle = document.querySelector(".easy-progress");
    const mediumprogresscircle = document.querySelector(".medium-progress");
    const hardprogresscircle = document.querySelector(".hard-progress");
    const easylevel = document.getElementById("easy-level");
    const mediumlevel = document.getElementById("medium-level");
    const hardlevel = document.getElementById("hard-level");
    const cardstatsContainer = document.querySelector(".stats-cards"); 

    // return true or false based on a regex
    function validateUsername(username) {
        if (username.trim() === "") {
            alert("Username should not be empty");
            return false;
        }
        const regex = /^[a-zA-Z0-9_-]{1,20}$/;
        const isMatching = regex.test(username);
        if (!isMatching) {
            alert("Invalid Username");
        }
        return isMatching;
    }

    async function fetchUserDetails(username) {

        try{
            searchButton.textContent = "Searching...";
            searchButton.disabled = true;

            // const response = await fetch(url);
            const proxyUrl = "https://cors-anywhere.herokuapp.com/"; 
            const targetUrl = "https://leetcode.com/graphql/";
            
            const myHeaders = new Headers();
            myHeaders.append("content-type", "application/json");

            const graphql = JSON.stringify({
                query: "\n    query userSessionProgress($username: String!) {\n  allQuestionsCount {\n    difficulty\n    count\n  }\n  matchedUser(username: $username) {\n    submitStats {\n      acSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n      totalSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n    }\n  }\n}\n    ",
                variables: { "username": `${username}` }
            })
            const requestOptions = {
                method: "POST",
                headers: myHeaders,
                body: graphql,
                redirect: "follow"
            };

            const response = await fetch(proxyUrl+targetUrl, requestOptions);
            if(!response.ok) {
                throw new Error ("Unable to fetch the User Details");
            }
            const parsedData = await response.json();
            console.log("logging data: ", parsedData);

            displayUserData(parsedData);
        }
        catch(error){
            statsContainer.innerHTML = `<p>${error.message}</p>`
        }
        finally {
            searchButton.textContent = "Search";
            searchButton.disabled = false;

        }
    }

    function updateprogress(solved, total, level, circle) {
        const progressDegree = (solved/total)*100;
        circle.style.setProperty("--progress-degree", `${progressDegree}%`);
        level.textContent = `${solved}/${total}`;
    }
    
    function displayUserData(parsedData) {
        const totalQues = parsedData.data.allQuestionsCount[0].count;
        const totalEasyQues = parsedData.data.allQuestionsCount[1].count;
        const totalMediumQues = parsedData.data.allQuestionsCount[2].count;
        const totalHardQues = parsedData.data.allQuestionsCount[3].count;

        const solvedTotalQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[0].count;
          const solvedTotalEasyQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[1].count;
            const solvedTotalMediumQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[2].count;
              const solvedTotalHardQues = parsedData.data.matchedUser.submitStats.acSubmissionNum[3].count;

              updateprogress(solvedTotalEasyQues, totalEasyQues, easylevel, easyprogresscircle);
              updateprogress(solvedTotalMediumQues, totalMediumQues, mediumlevel, mediumprogresscircle);
              updateprogress(solvedTotalHardQues, totalHardQues, hardlevel, hardprogresscircle);

              const cardsData = 
            [
                {level: "Overall Submissions", value:parsedData.data.matchedUser.submitStats.totalSubmissionNum[0].submissions},
                 {level: "Overall Easy Submissions", value:parsedData.data.matchedUser.submitStats.totalSubmissionNum[1].submissions},
                  {level: "Overall Medium Submissions", value:parsedData.data.matchedUser.submitStats.totalSubmissionNum[2].submissions},
                   {level: "Overall Hard Submissions", value:parsedData.data.matchedUser.submitStats.totalSubmissionNum[3].submissions},
            ];

            console.log("card ka data:", cardsData);

            cardstatsContainer.innerHTML = cardsData.map(
                data => 
                    `<div class="card">
                    <h4>${data.level}</h4>
                    <p>${data.value}</p>
                    </div>`
            ).join("")
    }
    
    searchButton.addEventListener('click', function() {
        const username = usernameInput.value;
        console.log("logging username:", username);
        if (validateUsername(username)) {
            fetchUserDetails(username);
        }
    })
})