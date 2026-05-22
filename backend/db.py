import mysql.connector

def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="Nishant@SQL1",
        database="studymate_ai"
    )