import sqlite3

DB = "db.sqlite3"

# ID заказа, который нужно обновить
order_id = 3

# Доступные статусы:
# 'accepted'   — Принят
# 'cooking'    — Готовится
# 'delivering' — В пути
# 'delivered'  — Доставлен
new_status = "cooking"

try:
    conn = sqlite3.connect(DB)
    cursor = conn.cursor()

    cursor.execute(
        "UPDATE orders SET status = ? WHERE id = ?",
        (new_status, order_id)
    )
    conn.commit()

    if cursor.rowcount > 0:
        print(f"Успех: Статус заказа №{order_id} изменен на '{new_status}'.")
    else:
        print(f"Ошибка: Заказ с id = {order_id} не найден.")

except sqlite3.Error as e:
    print(f"Ошибка базы данных: {e}")
finally:
    if conn:
        conn.close()