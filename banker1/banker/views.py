
import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .utils import banker_algorithm


@csrf_exempt
def banker_api(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)

            allocation = data.get("allocation")
            max_need = data.get("max")
            available = data.get("available")

            # kiểm tra dữ liệu
            if not allocation or not max_need or not available:
                return JsonResponse({
                    "error": "Missing data"
                }, status=400)

            result = banker_algorithm(allocation, max_need, available)

            return JsonResponse(result, safe=False)

        except Exception as e:
            return JsonResponse({
                "error": str(e)
            }, status=500)

    return JsonResponse({
        "error": "Only POST method allowed"
    }, status=405)