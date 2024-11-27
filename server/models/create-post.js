const publishPost = async () => {
    try {
        // Get form data
        const form = document.getElementById('postForm');
        const formData = new FormData(form);
        
        // Get Quill editor content
        const quillContent = quill.root.innerHTML;
        formData.set('content', quillContent);
        formData.set('status', 'published');

        // Show loading state
        const publishButton = document.getElementById('publishPost');
        const originalText = publishButton.innerHTML;
        publishButton.innerHTML = '<i class="bi bi-hourglass"></i> Publishing...';
        publishButton.disabled = true;

        // Send the request
        const response = await fetch('/admin/posts', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error('Failed to publish post');
        }

        const result = await response.json();

        // Show success message
        alert('Post published successfully!');
        
        // Redirect to the post list or edit page
        window.location.href = `/admin/posts/${result.postId}`;

    } catch (error) {
        console.error('Error publishing post:', error);
        alert('Failed to publish post. Please try again.');
        
        // Reset button state
        publishButton.innerHTML = originalText;
        publishButton.disabled = false;
    }
};

// Add event listener to publish button
document.getElementById('publishPost').addEventListener('click', publishPost);