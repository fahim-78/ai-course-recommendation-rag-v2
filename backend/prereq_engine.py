import re

def extract_prerequisites(text):
    """
    Extract prerequisite courses from text using regex
    Example: "Prerequisite: CS101 and MATH120"
    """
    pattern = r"Prerequisite[s]?: (.+)"
    match = re.search(pattern, text, re.IGNORECASE)

    if not match:
        return []

    prereq_text = match.group(1)

    # Extract course codes like CS101, MATH120
    courses = re.findall(r"[A-Z]{2,4}\d{3}", prereq_text)

    return courses


def check_eligibility(course_text, completed_courses):
    """
    Check if student is eligible
    """
    prereqs = extract_prerequisites(course_text)

    if not prereqs:
        return {
            "decision": "Eligible",
            "missing": []
        }

    missing = [c for c in prereqs if c not in completed_courses]

    if len(missing) == 0:
        return {
            "decision": "Eligible",
            "missing": []
        }
    else:
        return {
            "decision": "Not Eligible",
            "missing": missing
        }