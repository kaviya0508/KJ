
// KJ - Social Media Platform

const API_URL = "http://127.0.0.1:8000/api";

const postContent = document.getElementById("postContent");
const publishBtn = document.getElementById("publishBtn");
const postsContainer = document.getElementById("postsContainer");
const postCount = document.getElementById("postCount");
const searchInput = document.getElementById("searchInput");

const username = "kaviya";

let savedPosts = [];


// Display comments
function displayComment(comment, commentsList) {

    const commentItem = document.createElement("div");

    commentItem.className = "comment-item";

    commentItem.textContent =
        comment.username + ": " + comment.content;

    commentsList.appendChild(commentItem);
}


// Display a post
function displayPost(post, newest = true) {

    const article = document.createElement("article");

    article.className = "post";
    article.dataset.postId = post.id;

    const header = document.createElement("div");
    header.className = "post-header";

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = post.author.charAt(0).toUpperCase();

    const userInfo = document.createElement("div");

    const name = document.createElement("h4");
    name.textContent = post.author;

    const time = document.createElement("small");
    time.textContent = "@" + post.author + " · " + post.created_at;

    userInfo.append(name, time);
    header.append(avatar, userInfo);

    const content = document.createElement("p");
    content.className = "post-text";
    content.textContent = post.content;

    const footer = document.createElement("div");
    footer.className = "post-footer";

    const likeButton = document.createElement("button");
    likeButton.className = "like-btn";

    if (post.liked) {

        likeButton.classList.add("liked");

        likeButton.innerHTML = `♥ Liked <span>${post.likes}</span>`;

    } else {

        likeButton.innerHTML = `♡ Like <span>${post.likes}</span>`;

    }

    const commentButton = document.createElement("button");

    commentButton.className = "comment-toggle";
    commentButton.textContent = "♧ Comment";

    footer.append(likeButton, commentButton);

    const commentSection = document.createElement("div");
    commentSection.className = "comment-section";

    const commentsList = document.createElement("div");
    commentsList.className = "comments-list";

    (post.comments || []).forEach(function(comment) {
        displayComment(comment, commentsList);
    });

    const commentInput = document.createElement("div");
    commentInput.className = "comment-input";

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Write a comment...";

    const sendButton = document.createElement("button");

    sendButton.className = "comment-submit";
    sendButton.textContent = "Send";

    commentInput.append(input, sendButton);

    commentSection.append(commentsList, commentInput);

    article.append(header, content, footer, commentSection);

    if (newest) {
        postsContainer.prepend(article);
    } else {
        postsContainer.appendChild(article);
    }

}


// Update post count
function updatePostCount() {

    if (postCount) {
        postCount.textContent = savedPosts.length;
    }

}


// Load posts from Django
async function loadPosts() {

    try {

        const response = await fetch(`${API_URL}/posts/`);

        if (!response.ok) {
            throw new Error("Could not load posts");
        }

        const posts = await response.json();

        savedPosts = posts;

        postsContainer.innerHTML = "";

        posts.forEach(function(post) {
            displayPost(post, false);
        });

        updatePostCount();

        console.log("Posts loaded from Django!");

    } catch (error) {

        console.error(error);

        alert("Unable to load posts. Check whether Django server is running.");

    }

}


// Publish a post to Django
publishBtn.addEventListener("click", async function() {

    const content = postContent.value.trim();

    if (content === "") {

        alert("Please write something first!");

        return;

    }

    publishBtn.disabled = true;

    try {

        const response = await fetch(`${API_URL}/posts/create/`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                username: username,
                content: content
            })

        });

        const newPost = await response.json();

        if (!response.ok) {
            throw new Error(newPost.error || "Could not publish post");
        }

        savedPosts.unshift(newPost);

        displayPost(newPost);

        postContent.value = "";

        updatePostCount();

        alert("Your post has been saved to KJ!");

    } catch (error) {

        console.error(error);

        alert(error.message);

    } finally {

        publishBtn.disabled = false;

    }

});


// Handle likes and comments
postsContainer.addEventListener("click", async function(event) {

    // Like a post
    if (event.target.closest(".like-btn")) {

        const button = event.target.closest(".like-btn");

        const post = button.closest(".post");

        const postId = post.dataset.postId;

        button.disabled = true;

        try {

            const response = await fetch(
                `${API_URL}/posts/${postId}/like/`,
                { method: "POST" }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Like failed");
            }

            button.classList.toggle("liked", result.liked);

            button.innerHTML = result.liked
                ? `♥ Liked <span>${result.likes}</span>`
                : `♡ Like <span>${result.likes}</span>`;

        } catch (error) {

            console.error(error);

            alert("Unable to save like!");

        } finally {

            button.disabled = false;

        }

    }


    // Show or hide comments
    if (event.target.closest(".comment-toggle")) {

        const post = event.target.closest(".post");

        const section = post.querySelector(".comment-section");

        section.classList.toggle("show");

    }


    // Add a comment
    if (event.target.closest(".comment-submit")) {

        const button = event.target.closest(".comment-submit");

        const post = button.closest(".post");

        const postId = post.dataset.postId;

        const input = post.querySelector(".comment-input input");

        const commentsList = post.querySelector(".comments-list");

        const comment = input.value.trim();

        if (comment === "") {

            alert("Please enter a comment!");

            return;

        }

        button.disabled = true;

        try {

            const response = await fetch(
                `${API_URL}/posts/${postId}/comments/`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        content: comment
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Could not save comment");
            }

            displayComment(result, commentsList);

            input.value = "";

            alert("Comment saved successfully!");

        } catch (error) {

            console.error(error);

            alert(error.message);

        } finally {

            button.disabled = false;

        }

    }

});


// Update Follow button appearance
function updateFollowButton(button, isFollowing) {

    button.textContent = isFollowing ? "Following" : "Follow";

    button.style.backgroundColor = isFollowing
        ? "#F06B55"
        : "#FFF0EA";

    button.style.color = isFollowing
        ? "white"
        : "#D94F3B";

}


// Load existing Follow status and handle Follow/Unfollow
async function setupFollowButtons() {

    const followButtons = document.querySelectorAll(".follow-btn");

    console.log("Follow buttons found:", followButtons.length);

    // Load existing follow status from Django
    try {

        const response = await fetch(`${API_URL}/follows/`);

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not load follow status");
        }

        followButtons.forEach(function(button) {

            const targetUsername = button.dataset.username;

            const isFollowing = data.following.includes(targetUsername);

            updateFollowButton(button, isFollowing);

        });

    } catch (error) {

        console.error("Could not load follow status:", error);

    }


    // Handle Follow and Unfollow clicks
    followButtons.forEach(function(button) {

        button.addEventListener("click", async function() {

            const targetUsername = button.dataset.username;

            if (!targetUsername) {

                alert("Username is missing!");

                return;

            }

            button.disabled = true;

            try {

                const response = await fetch(
                    `${API_URL}/users/${targetUsername}/follow/`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        }
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.error || "Follow failed");
                }

                updateFollowButton(button, result.following);

            } catch (error) {

                console.error("Follow error:", error);

                alert("Follow failed: " + error.message);

            } finally {

                button.disabled = false;

            }

        });

    });

}


// Search posts
searchInput.addEventListener("input", function() {

    const searchText = searchInput.value.toLowerCase();

    document.querySelectorAll(".post").forEach(function(post) {

        const postText = post.textContent.toLowerCase();

        post.style.display = postText.includes(searchText)
            ? "block"
            : "none";

    });

});


// Start the application
setupFollowButtons();

loadPosts();

console.log("KJ Social Media Platform is running!");
