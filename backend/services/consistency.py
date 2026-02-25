from sqlalchemy import text
from .db import get_db_connection

def check_consistency(db_url):
    connection, error = get_db_connection(db_url)
    if error:
        return {"error": error}
    
    results = {
        "integrity_violations": [],
        "null_violations": []
    }
    
    try:
        # Create inspector
        from sqlalchemy import inspect
        inspector = inspect(connection)
        
        # 1. Inspect Foreign Keys and check for orphans
        orphans = check_foreign_keys(inspector, connection)
        results["integrity_violations"].extend(orphans)
        
    except Exception as e:
        results["error"] = str(e)
    finally:
        connection.close()
        
    return results

def check_foreign_keys(inspector, connection):
    violations = []
    table_names = inspector.get_table_names()
    
    for table in table_names:
        fks = inspector.get_foreign_keys(table)
        for fk in fks:
            constrained_table = table
            constrained_columns = fk['constrained_columns']
            referred_table = fk['referred_table']
            referred_columns = fk['referred_columns']
            
            # Construct a query to find orphans
            # SELECT count(*) FROM constrained_table WHERE constrained_col NOT IN (SELECT referred_col FROM referred_table)
            # Handling NULLs: usually NULL FKs are allowed unless NOT NULL constraint exists.
            
            # Simplified query for single column FK
            if len(constrained_columns) == 1:
                col = constrained_columns[0]
                ref_col = referred_columns[0]
                query = text(f"SELECT COUNT(*) FROM {constrained_table} WHERE {col} IS NOT NULL AND {col} NOT IN (SELECT {ref_col} FROM {referred_table})")
                result = connection.execute(query).scalar()
                if result > 0:
                    violations.append(f"Table '{constrained_table}' has {result} orphaned records referencing '{referred_table}' via column '{col}'")
                    
    return violations
