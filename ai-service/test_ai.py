"""Run with: python -m unittest"""
import io
import unittest

from docx import Document

from matcher import calculate_match_score
from parser import extract_phone, extract_skills, parse_resume


class ParserTest(unittest.TestCase):
    def test_skills_with_symbols(self):
        self.assertEqual(set(extract_skills("C++, C# and Node.js")), {"c++", "c#", "node.js"})

    def test_skill_inside_another_word_is_ignored(self):
        self.assertEqual(extract_skills("JavaScript"), ["javascript"])

    def test_ordinary_words_are_not_skills(self):
        self.assertEqual(extract_skills("Took products from zero to go to market in less time"), [])
        self.assertEqual(set(extract_skills("Go, Rust, LESS")), {"go", "rust", "less"})

    def test_phone(self):
        self.assertIsNone(extract_phone("2018 - 2022 Engineer"))
        self.assertEqual(extract_phone("2018 - 2022, call +91 98765 43210"), "+91 98765 43210")
        self.assertEqual(extract_phone("(555) 123-4567"), "(555) 123-4567")
        self.assertEqual(extract_phone("Call 098765 43210"), "098765 43210")

    def test_docx_tables_are_read(self):
        doc = Document()
        doc.add_paragraph("jane@example.com")
        doc.add_table(1, 1).cell(0, 0).text = "Python"
        buffer = io.BytesIO()
        doc.save(buffer)
        result = parse_resume(buffer.getvalue(), "Jane.docx")
        self.assertEqual((result["email"], result["skills"]), ("jane@example.com", ["python"]))

    def test_corrupt_file_is_a_value_error(self):
        with self.assertRaises(ValueError):
            parse_resume(b"not a pdf", "x.pdf")


class MatcherTest(unittest.TestCase):
    JOB = "Backend engineer. Build REST APIs with Node.js, Express and MongoDB. Docker and AWS required."

    def test_empty_and_stop_words_only(self):
        self.assertEqual(calculate_match_score("", self.JOB), 0.0)
        self.assertEqual(calculate_match_score("the and of", "is a the"), 0.0)

    def test_close_fit_beats_unrelated(self):
        fit = calculate_match_score("Backend engineer, REST APIs in Node.js, Express, MongoDB, Docker, AWS", self.JOB)
        unrelated = calculate_match_score("Pastry chef with bakery experience", self.JOB)
        self.assertGreater(fit, 25)
        self.assertLess(unrelated, 10)


if __name__ == "__main__":
    unittest.main()
