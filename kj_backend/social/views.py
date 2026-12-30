
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.models import User
from django.db.models import Count
from .models import Post, Like, Comment, Follow
import json


# Display all posts
def post_list(request):

    username = 'kaviya'

    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found'}, status=404)

    posts = Post.objects.annotate(
        like_count=Count('likes')
    ).order_by('-created_at')

    data = []

    for post in posts:
        data.append({
            'id': post.id,
            'author': post.author.username,
            'content': post.content,
            'created_at': post.created_at.strftime('%Y-%m-%d %H:%M'),

            'likes': post.like_count,

            'liked': Like.objects.filter(
                user=user,
                post=post
            ).exists(),

            'comments': [
                {
                    'id': comment.id,
                    'username': comment.user.username,
                    'content': comment.content,
                    'created_at': comment.created_at.strftime('%Y-%m-%d %H:%M')
                }
                for comment in post.comments.all().order_by('created_at')
            ]
        })

    return JsonResponse(data, safe=False)


# Create a new post
@csrf_exempt
def create_post(request):

    if request.method == 'POST':
        try:
            body = json.loads(request.body)

            username = body.get('username')
            content = body.get('content', '').strip()

            if not username or not content:
                return JsonResponse(
                    {'error': 'Username and content are required'},
                    status=400
                )

            user = User.objects.get(username=username)

            post = Post.objects.create(
                author=user,
                content=content
            )

            return JsonResponse({
                'id': post.id,
                'author': post.author.username,
                'content': post.content,
                'created_at': post.created_at.strftime('%Y-%m-%d %H:%M'),
                'likes': 0,
                'liked': False,
                'comments': []
            }, status=201)

        except User.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)

        except (json.JSONDecodeError, TypeError):
            return JsonResponse({'error': 'Invalid JSON'}, status=400)

    return JsonResponse({'error': 'POST method required'}, status=405)


# Like and unlike posts
@csrf_exempt
def toggle_like(request, post_id):

    if request.method == 'POST':
        try:
            user = User.objects.get(username='kaviya')
            post = Post.objects.get(id=post_id)

            like, created = Like.objects.get_or_create(
                user=user,
                post=post
            )

            if not created:
                like.delete()

            like_count = Like.objects.filter(post=post).count()

            return JsonResponse({
                'message': 'Post liked' if created else 'Like removed',
                'liked': created,
                'likes': like_count
            })

        except User.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)

        except Post.DoesNotExist:
            return JsonResponse({'error': 'Post not found'}, status=404)

    return JsonResponse({'error': 'POST method required'}, status=405)


# Add a comment
@csrf_exempt
def add_comment(request, post_id):

    if request.method == 'POST':
        try:
            body = json.loads(request.body)

            content = body.get('content', '').strip()

            if not content:
                return JsonResponse(
                    {'error': 'Comment cannot be empty'},
                    status=400
                )

            user = User.objects.get(username='kaviya')
            post = Post.objects.get(id=post_id)

            comment = Comment.objects.create(
                user=user,
                post=post,
                content=content
            )

            return JsonResponse({
                'id': comment.id,
                'username': comment.user.username,
                'content': comment.content,
                'created_at': comment.created_at.strftime('%Y-%m-%d %H:%M')
            }, status=201)

        except User.DoesNotExist:
            return JsonResponse({'error': 'User not found'}, status=404)

        except Post.DoesNotExist:
            return JsonResponse({'error': 'Post not found'}, status=404)

        except (json.JSONDecodeError, TypeError):
            return JsonResponse({'error': 'Invalid JSON'}, status=400)

    return JsonResponse({'error': 'POST method required'}, status=405)


# Follow and unfollow users
@csrf_exempt
def toggle_follow(request, target_username):

    if request.method == 'POST':
        try:
            follower = User.objects.get(username='kaviya')

            following, created_user = User.objects.get_or_create(
                username=target_username
            )

            if follower == following:
                return JsonResponse(
                    {'error': 'You cannot follow yourself'},
                    status=400
                )

            follow, created = Follow.objects.get_or_create(
                follower=follower,
                following=following
            )

            if not created:
                follow.delete()

            return JsonResponse({
                'following': created,
                'message': 'User followed' if created else 'User unfollowed'
            })

        except User.DoesNotExist:
            return JsonResponse(
                {'error': 'User not found'},
                status=404
            )

    return JsonResponse(
        {'error': 'POST method required'},
        status=405
    )

# Get the list of users followed by Kaviya
def follow_list(request):

    if request.method == 'GET':

        try:
            user = User.objects.get(username='kaviya')

            following_users = Follow.objects.filter(
                follower=user
            ).select_related('following')

            usernames = [
                follow.following.username
                for follow in following_users
            ]

            return JsonResponse({
                'following': usernames
            })

        except User.DoesNotExist:

            return JsonResponse(
                {'error': 'User not found'},
                status=404
            )

    return JsonResponse(
        {'error': 'GET method required'},
        status=405
    )
