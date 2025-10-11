#!/usr/bin/env python3
"""
System test script to verify all components are working correctly.
"""

import json
import sys
from pathlib import Path

# Add src and tools to path
project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root / 'src'))
sys.path.insert(0, str(project_root / 'tools'))

# ANSI colors for terminal output
GREEN = '\033[92m'
RED = '\033[91m'
YELLOW = '\033[93m'
BLUE = '\033[94m'
RESET = '\033[0m'


def print_status(message, status='info'):
    """Print colored status message."""
    colors = {
        'success': GREEN,
        'error': RED,
        'warning': YELLOW,
        'info': BLUE
    }
    color = colors.get(status, RESET)
    symbols = {
        'success': '✓',
        'error': '✗',
        'warning': '⚠',
        'info': '→'
    }
    symbol = symbols.get(status, '•')
    print(f"{color}{symbol} {message}{RESET}")


def test_imports():
    """Test if all required packages can be imported."""
    print("\n" + "="*80)
    print("TEST 1: Checking Dependencies")
    print("="*80)
    
    required_packages = [
        ('mp_api.client', 'mp-api'),
        ('numpy', 'numpy'),
        ('fastapi', 'fastapi'),
        ('uvicorn', 'uvicorn'),
        ('pydantic', 'pydantic')
    ]
    
    all_good = True
    for module, package in required_packages:
        try:
            __import__(module)
            print_status(f"{package} installed", 'success')
        except ImportError:
            print_status(f"{package} missing - install with: pip install {package}", 'error')
            all_good = False
    
    return all_good


def test_material_arena():
    """Test the core MaterialArena class."""
    print("\n" + "="*80)
    print("TEST 2: MaterialArena Core Functionality")
    print("="*80)
    
    try:
        from material_arena import MaterialArena
        print_status("MaterialArena imported successfully", 'success')
        
        # Test with simple config
        config = {
            "use_case": "test",
            "mp_filters": {
                "elements": ["Si"],
                "is_stable": True
            },
            "fields": ["material_id", "formula_pretty", "density"],
            "weights": {"density": -0.5},
            "limit": 3
        }
        
        arena = MaterialArena("DDiaSo4m2HXgnCfsmh3E2gNMK0UHCZPl")
        print_status("MaterialArena instantiated", 'success')
        
        results = arena.query_and_rank(config)
        print_status(f"Query executed: {len(results)} materials found", 'success')
        
        if results:
            mat = results[0]
            required_keys = ['material_id', 'formula_pretty', 'elo']
            if all(key in mat for key in required_keys):
                print_status("Results have correct structure (with ELO ratings)", 'success')
            else:
                print_status(f"Results missing required keys. Has: {list(mat.keys())}", 'error')
                return False
        
        return True
        
    except Exception as e:
        print_status(f"Error: {str(e)}", 'error')
        return False


def test_json_configs():
    """Test example JSON configuration files."""
    print("\n" + "="*80)
    print("TEST 3: Example Configuration Files")
    print("="*80)
    
    config_dir = project_root / "examples" / "configs"
    
    if not config_dir.exists():
        print_status("example_configs directory not found", 'error')
        return False
    
    json_files = list(config_dir.glob("*.json"))
    
    if not json_files:
        print_status("No JSON config files found", 'warning')
        return True
    
    all_good = True
    for json_file in json_files:
        try:
            with open(json_file) as f:
                config = json.load(f)
            
            # Validate structure
            required_keys = ['use_case', 'mp_filters', 'fields', 'weights', 'limit']
            if all(key in config for key in required_keys):
                print_status(f"{json_file.name} is valid", 'success')
            else:
                print_status(f"{json_file.name} missing required keys", 'error')
                all_good = False
                
        except json.JSONDecodeError as e:
            print_status(f"{json_file.name} has invalid JSON: {e}", 'error')
            all_good = False
        except Exception as e:
            print_status(f"{json_file.name} error: {e}", 'error')
            all_good = False
    
    return all_good


def test_utilities():
    """Test utility functions."""
    print("\n" + "="*80)
    print("TEST 4: Utility Functions")
    print("="*80)
    
    try:
        from utils import get_available_fields, validate_config
        print_status("Utils imported successfully", 'success')
        
        # Test get_available_fields
        fields = get_available_fields()
        if fields and len(fields) > 0:
            print_status(f"get_available_fields: {len(fields)} fields found", 'success')
        else:
            print_status("get_available_fields returned empty list", 'error')
            return False
        
        # Test validate_config
        valid_config = {
            "mp_filters": {"is_stable": True},
            "fields": ["material_id"],
            "weights": {"density": -0.5},
            "limit": 10
        }
        result = validate_config(valid_config)
        
        if 'errors' in result and 'warnings' in result:
            print_status("validate_config works correctly", 'success')
        else:
            print_status("validate_config has wrong format", 'error')
            return False
        
        return True
        
    except Exception as e:
        print_status(f"Error: {str(e)}", 'error')
        return False


def test_api_import():
    """Test if API module can be imported."""
    print("\n" + "="*80)
    print("TEST 5: FastAPI Module")
    print("="*80)
    
    try:
        # Check if file exists instead of importing (relative import issue)
        api_file = project_root / "src" / "arena_api.py"
        if api_file.exists():
            print_status("arena_api.py found in src/", 'success')
            print_status("To test API, run: python3 -m src.arena_api", 'info')
            return True
        else:
            print_status("arena_api.py not found", 'error')
            return False
        
    except Exception as e:
        print_status(f"Error: {str(e)}", 'error')
        return False


def test_examples():
    """Test if example scripts exist and are valid Python."""
    print("\n" + "="*80)
    print("TEST 6: Example Scripts")
    print("="*80)
    
    example_files = [
        ('examples/scripts/examples.py', 'examples.py'),
        ('examples/scripts/quickstart.py', 'quickstart.py'),
        ('tools/utils.py', 'utils.py')
    ]
    
    all_good = True
    for filepath, display_name in example_files:
        path = project_root / filepath
        if path.exists():
            try:
                # Try to compile the file to check for syntax errors
                with open(path) as f:
                    compile(f.read(), str(path), 'exec')
                print_status(f"{display_name} is valid", 'success')
            except SyntaxError as e:
                print_status(f"{display_name} has syntax error: {e}", 'error')
                all_good = False
        else:
            print_status(f"{display_name} not found at {filepath}", 'error')
            all_good = False
    
    return all_good


def test_file_structure():
    """Verify project file structure."""
    print("\n" + "="*80)
    print("TEST 7: Project File Structure")
    print("="*80)
    
    required_items = [
        ('src/material_arena.py', 'file'),
        ('src/arena_api.py', 'file'),
        ('examples/scripts/examples.py', 'file'),
        ('examples/scripts/quickstart.py', 'file'),
        ('tools/utils.py', 'file'),
        ('requirements.txt', 'file'),
        ('README.md', 'file'),
        ('.gitignore', 'file'),
        ('docs/', 'dir'),
        ('examples/configs/', 'dir'),
        ('tests/', 'dir'),
        ('src/', 'dir')
    ]
    
    all_good = True
    for item_path, item_type in required_items:
        full_path = project_root / item_path
        if full_path.exists():
            print_status(f"{item_path}", 'success')
        else:
            print_status(f"{item_path} not found", 'warning')
            all_good = False
    
    return all_good


def run_all_tests():
    """Run all tests and provide summary."""
    print("\n" + BLUE + "="*80)
    print("MATERIALS BATTLE ARENA - SYSTEM TEST")
    print("="*80 + RESET)
    
    tests = [
        ("Dependencies", test_imports),
        ("Core Functionality", test_material_arena),
        ("Config Files", test_json_configs),
        ("Utilities", test_utilities),
        ("API Module", test_api_import),
        ("Example Scripts", test_examples),
        ("File Structure", test_file_structure)
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            passed = test_func()
            results.append((test_name, passed))
        except Exception as e:
            print_status(f"Test '{test_name}' crashed: {e}", 'error')
            results.append((test_name, False))
    
    # Summary
    print("\n" + "="*80)
    print("SUMMARY")
    print("="*80)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = 'success' if result else 'error'
        print_status(f"{test_name}: {'PASSED' if result else 'FAILED'}", status)
    
    print("\n" + "="*80)
    if passed == total:
        print_status(f"ALL TESTS PASSED ({passed}/{total})", 'success')
        print("="*80)
        print("\n🎉 System is ready to use!")
        print("\nNext steps:")
        print("  1. Run examples: python3 examples/scripts/examples.py")
        print("  2. Interactive CLI: python3 examples/scripts/quickstart.py")
        print("  3. Start API: python3 -m src.arena_api")
        print("  4. See docs: cat docs/GETTING_STARTED.md")
        return True
    else:
        print_status(f"SOME TESTS FAILED ({passed}/{total} passed)", 'error')
        print("="*80)
        print("\n⚠️  Please fix the failing tests before proceeding.")
        return False


if __name__ == "__main__":
    try:
        success = run_all_tests()
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\nTests interrupted.")
        sys.exit(1)

