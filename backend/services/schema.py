from sqlalchemy import inspect
from .db import get_db_connection

def get_schema_details(db_url):
    connection, error = get_db_connection(db_url)
    if error:
        return {"error": error}
        
    schema_info = {"tables": [], "relationships": []}
    
    try:
        inspector = inspect(connection)
        table_names = inspector.get_table_names()
        
        for table in table_names:
            columns = []
            for col in inspector.get_columns(table):
                columns.append({
                    "name": col["name"],
                    "type": str(col["type"]),
                    "primary_key": col["primary_key"],
                    "nullable": col["nullable"]
                })
            
            fks = inspector.get_foreign_keys(table)
            for fk in fks:
                schema_info["relationships"].append({
                    "from_table": table,
                    "to_table": fk["referred_table"],
                    "from_col": fk["constrained_columns"],
                    "to_col": fk["referred_columns"]
                })
                
            schema_info["tables"].append({
                "name": table,
                "columns": columns
            })
            
    except Exception as e:
        schema_info["error"] = str(e)
    finally:
        connection.close()
        
    return schema_info
