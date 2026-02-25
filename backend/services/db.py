from sqlalchemy import create_engine, inspect, text
from sqlalchemy.exc import SQLAlchemyError

def get_db_connection(db_url):
    try:
        engine = create_engine(db_url)
        connection = engine.connect()
        return connection, None
    except SQLAlchemyError as e:
        return None, str(e)

def get_inspector(extension_injector):
     # Handle dependency injection if needed, or just create engine
     pass
