from django.db import models

# Create your models here.
class TypingProblem(models.Model):
    sentence = models.CharField(max_length=200, verbose_name="お題の文章")
    difficulty = models.IntegerField(default=1, verbose_name="難易度")

    def __str__(self):
        return self.sentence