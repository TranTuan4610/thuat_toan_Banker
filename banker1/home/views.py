from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt
import json


# banker algorithm
def get_home(request):
    return render(request, 'home/home.html')

def banker_algorithm(allocation, max_matrix, available):
    n = len(allocation)
    m = len(available)

    need = [[max_matrix[i][j] - allocation[i][j] for j in range(m)] for i in range(n)]

    work = available[:]
    finish = [False] * n
    safe_sequence = []

    while len(safe_sequence) < n:
        found = False

        for i in range(n):
            if not finish[i] and all(need[i][j] <= work[j] for j in range(m)):
                for j in range(m):
                    work[j] += allocation[i][j]

                finish[i] = True
                safe_sequence.append(i)
                found = True

        if not found:
            break

    if len(safe_sequence) == n:
        return True, safe_sequence
    else:
        return False, []


# API VIEW
@csrf_exempt
def banker_api(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)

            allocation = data["allocation"]
            max_matrix = data["max"]
            available = data["available"]

            safe, sequence = banker_algorithm(allocation, max_matrix, available)

            return JsonResponse({
                "safe": safe,
                "safe_sequence": sequence
            })

        except Exception as e:
            return JsonResponse({
                "error": str(e)
            }, status=500)

    return JsonResponse({"error": "Invalid request"}, status=400)