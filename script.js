const API_URL = "https://jsonplaceholder.typicode.com/posts";

const postsGrid = document.getElementById("posts-grid");
const statusEl = document.getElementById("status");
const postCountEl = document.getElementById("post-count");

let postCount = 0;

function setStatus(message, isError = false) {
    statusEl.innerHTML = "";
    statusEl.classList.remove("hidden", "error");

    if (!message) {
        statusEl.classList.add("hidden");
        return;
    }

    statusEl.textContent = message;
    if (isError) {
        statusEl.classList.add("error");
        const retryBtn = document.createElement("button");
        retryBtn.type = "button";
        retryBtn.className = "retry-btn";
        retryBtn.textContent = "Retry";
        retryBtn.addEventListener("click", loadPosts);
        statusEl.appendChild(retryBtn);
    }
}

function updateCount() {
    postCountEl.textContent = postCount > 0 ? `${postCount} posts` : "";
}

function createCard(post) {
    const card = document.createElement("article");
    card.className = "post-card";
    card.dataset.id = post.id;

    const meta = document.createElement("p");
    meta.className = "post-meta";
    meta.textContent = `Post #${post.id}`;

    const title = document.createElement("h2");
    title.className = "post-title";
    title.textContent = post.title;

    const body = document.createElement("p");
    body.className = "post-body";
    body.textContent = post.body;

    const actions = document.createElement("div");
    actions.className = "post-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "action-btn edit-btn";
    editBtn.textContent = "Edit";
    editBtn.setAttribute("aria-label", `Edit post ${post.id}`);
    editBtn.addEventListener("click", () => editPost(post, card, editBtn));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "action-btn delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete post ${post.id}`);
    deleteBtn.addEventListener("click", () => deletePost(post, card, deleteBtn));

    actions.append(editBtn, deleteBtn);
    card.append(meta, title, body, actions);

    return card;
}

function renderPosts(posts) {
    postsGrid.innerHTML = "";
    postCount = posts.length;
    updateCount();

    if (posts.length === 0) {
        setStatus("No posts found.");
        return;
    }

    const fragment = document.createDocumentFragment();
    posts.forEach((post) => fragment.appendChild(createCard(post)));
    postsGrid.appendChild(fragment);
    setStatus("");
}

async function loadPosts() {
    setStatus("Loading posts...");
    postsGrid.innerHTML = "";
    postCountEl.textContent = "";

    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }

        const posts = await response.json();
        renderPosts(Array.isArray(posts) ? posts : []);
    } catch (error) {
        console.error("Failed to load posts:", error);
        setStatus("Could not load posts. Please check your connection and try again.", true);
    }
}

async function editPost(post, card, editBtn) {
    const newTitle = prompt("Enter the new title for this post:", post.title);

    if (newTitle === null) {
        return;
    }

    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle) {
        alert("Title cannot be empty.");
        return;
    }

    const originalTitle = post.title;
    editBtn.disabled = true;
    editBtn.textContent = "Saving...";

    try {
        const response = await fetch(`${API_URL}/${post.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: post.id,
                title: trimmedTitle,
                body: post.body,
                userId: post.userId
            })
        });

        if (!response.ok) {
            throw new Error(`Update failed with status ${response.status}`);
        }

        post.title = trimmedTitle;
        const titleEl = card.querySelector(".post-title");
        if (titleEl) {
            titleEl.textContent = trimmedTitle;
        }
    } catch (error) {
        console.error("Failed to update post:", error);
        alert("Could not update the post. Please try again.");
        post.title = originalTitle;
    } finally {
        editBtn.disabled = false;
        editBtn.textContent = "Edit";
    }
}

async function deletePost(post, card, deleteBtn) {
    deleteBtn.disabled = true;
    deleteBtn.textContent = "Deleting...";

    try {
        const response = await fetch(`${API_URL}/${post.id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error(`Delete failed with status ${response.status}`);
        }

        card.remove();
        postCount = Math.max(0, postCount - 1);
        updateCount();

        if (postCount === 0 && postsGrid.children.length === 0) {
            setStatus("No posts found.");
        }
    } catch (error) {
        console.error("Failed to delete post:", error);
        alert("Could not delete the post. Please try again.");
        deleteBtn.disabled = false;
        deleteBtn.textContent = "Delete";
    }
}

loadPosts();
