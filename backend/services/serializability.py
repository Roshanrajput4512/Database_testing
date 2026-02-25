import threading
import time
from sqlalchemy import text
from .db import get_db_connection

def test_serializability(db_url, test_type="lost_update"):
    # This is a simulation. Real testing requires controlling transaction isolation levels 
    # and precise timing which is hard in a generic tool without knowing the DB type perfectly.
    # We will simulate a "Lost Update" scenario.
    
    results = {"log": [], "anomalies_detected": False}
    
    def log(msg):
        results["log"].append(f"{time.time()}: {msg}")

    if test_type == "lost_update":
        # Simulating two threads updating the same counter
        # 1. Setup table
        conn, err = get_db_connection(db_url)
        if err: return {"error": err}
        
        try:
            conn.execute(text("CREATE TABLE IF NOT EXISTS serial_test (id INT PRIMARY KEY, val INT)"))
            conn.execute(text("DELETE FROM serial_test"))
            conn.execute(text("INSERT INTO serial_test (id, val) VALUES (1, 0)"))
            conn.commit()
            conn.close()
            
            def worker(worker_id):
                local_conn, _ = get_db_connection(db_url)
                try:
                    # Read
                    val = local_conn.execute(text("SELECT val FROM serial_test WHERE id=1")).scalar()
                    log(f"Worker {worker_id} read {val}")
                    time.sleep(0.1) # Simulate processing time to allow interleaving
                    
                    # Write
                    new_val = val + 1
                    local_conn.execute(text(f"UPDATE serial_test SET val = {new_val} WHERE id=1"))
                    local_conn.commit()
                    log(f"Worker {worker_id} updated to {new_val}")
                except Exception as e:
                    log(f"Worker {worker_id} error: {e}")
                finally:
                    local_conn.close()

            t1 = threading.Thread(target=worker, args=(1,))
            t2 = threading.Thread(target=worker, args=(2,))
            
            t1.start()
            t2.start()
            t1.join()
            t2.join()
            
            # Verify
            final_conn, _ = get_db_connection(db_url)
            final_val = final_conn.execute(text("SELECT val FROM serial_test WHERE id=1")).scalar()
            final_conn.close()
            
            log(f"Final value: {final_val}")
            
            if final_val != 2:
                results["anomalies_detected"] = True
                results["message"] = f"Lost Update Detected! Expected 2, got {final_val}. Transaction isolation might be insufficient."
            else:
                 results["message"] = "No anomalies detected (for this simple case)."

        except Exception as e:
            results["error"] = str(e)
            
    return results
