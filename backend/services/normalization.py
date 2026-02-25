import pandas as pd
from .db import get_db_connection

def check_normalization(db_url, table_name):
    # This checks for functional dependencies using data heuristics.
    
    connection, error = get_db_connection(db_url)
    if error:
        return {"error": error}
        
    try:
        query = f"SELECT * FROM {table_name}"
        df = pd.read_sql(query, connection)
        
        results = {
            "table": table_name,
            "row_count": len(df),
            "potential_violations": []
        }
        
        # Heuristic 1: Check for multi-valued attributes (lists in strings)
        # Very naive check: if any string contains commas and looks like a list
        for col in df.columns:
            if df[col].dtype == 'object':
                 if df[col].astype(str).str.contains(',').any():
                     results["potential_violations"].append(f"Column '{col}' might contain non-atomic values (1NF violation).")

        # Heuristic 2: Check for Partial Dependencies (if PK is composite)
        # This requires knowing PK. Assuming we get that from schema service or user input.
        # For now, we will skip implementation of partial dependency detection without PK info.
        
        # Heuristic 3: Check for Functional Dependencies (A -> B)
        # If A has unique values, A -> B is trivial.
        # If A has duplicate values, check if for every 'a' in A, 'b' in B is always same.
        
        # We can detect strong candidates for keys and dependencies.
        # If A -> B holds, and A is NOT a key, and B is not part of a key -> Transitive Dependency (3NF Violation).
        
        cols = df.columns
        dependencies = []
        for col_a in cols:
            for col_b in cols:
                if col_a == col_b: continue
                
                # Check if A -> B
                # Group by A, count unique B. If max unique B count is 1, then A -> B.
                is_dependent = df.groupby(col_a)[col_b].nunique().max() == 1
                if is_dependent:
                    dependencies.append(f"{col_a} -> {col_b}")
                    
        results["detected_dependencies"] = dependencies
        
    except Exception as e:
        results["error"] = str(e)
    finally:
        connection.close()
        
    return results
