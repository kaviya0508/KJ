
from django.urls import path
from . import views

urlpatterns = [
    path('posts/', views.post_list, name='post_list'),
    path('posts/create/', views.create_post, name='create_post'),
    path('posts/<int:post_id>/like/', views.toggle_like, name='toggle_like'),
    path('posts/<int:post_id>/comments/', views.add_comment, name='add_comment'),
    path('users/<str:target_username>/follow/', views.toggle_follow, name='toggle_follow'),
    path('follows/', views.follow_list, name='follow_list'),
]