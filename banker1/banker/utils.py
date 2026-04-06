def banker_algorithm(allocation, max_need, available):
    n = len(allocation)  # số process
    m = len(available)   # số resource

    # Tính need
    need = [
        [max_need[i][j] - allocation[i][j] for j in range(m)]
        for i in range(n)
    ]

    finish = [False] * n
    safe_sequence = []
    work = available[:]

    while len(safe_sequence) < n:
        found = False

        for i in range(n):
            if not finish[i] and all(need[i][j] <= work[j] for j in range(m)):
                # cấp phát
                for j in range(m):
                    work[j] += allocation[i][j]

                safe_sequence.append(i)
                finish[i] = True
                found = True

        if not found:
            return {
                "safe": False,
                "sequence": []
            }

    return {
        "safe": True,
        "sequence": safe_sequence
    }