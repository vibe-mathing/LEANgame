-- Reviewed school inferences. The numbers identify named statements and reasons
-- in the bilingual exercise vocabulary. Premises are proposition IDs, not student row numbers.
namespace MixedGeometry
-- 1. A triangle inside a triangle
def question1 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,1,[]⟩,⟨4,3,[2]⟩,⟨5,5,[1,4]⟩,⟨6,7,[3,5]⟩,⟨7,9,[4]⟩,⟨8,11,[6,7]⟩,⟨9,13,[6,7]⟩],[8,9])
-- 2. Two angles along a rectangle
def question2 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,3,[1]⟩,⟨4,5,[3]⟩,⟨5,7,[2,4]⟩,⟨6,9,[1,4,5]⟩,⟨7,11,[1,5]⟩,⟨8,13,[5,7]⟩],[5,6,8])
-- 3. Ordering the angles using an interior segment
def question3 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,3,[2]⟩,⟨4,5,[1,3]⟩,⟨5,7,[1]⟩,⟨6,9,[1,5]⟩],[4,6])
-- 4. The midpoint of one diagonal
def question4 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,3,[2]⟩,⟨4,5,[]⟩,⟨5,7,[1,3,4]⟩,⟨6,9,[5]⟩,⟨7,11,[1,6]⟩,⟨8,13,[7]⟩],[6,8])
-- 5. From the center to a chord
def question5 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,3,[1]⟩,⟨4,5,[2,3]⟩,⟨5,7,[1]⟩,⟨6,9,[1,2,5]⟩,⟨7,11,[2,3,6]⟩,⟨8,13,[4,5,7]⟩],[4,8])
-- 6. Strips in a trapezoid
def question6 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,3,[]⟩,⟨4,5,[1,3]⟩,⟨5,7,[1,3,4]⟩,⟨6,9,[1,2]⟩,⟨7,11,[1,2,5]⟩,⟨8,13,[1,6,7]⟩],[5,8])
-- 7. Extending a side by its own length
def question7 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,3,[1,2]⟩,⟨4,5,[1,2]⟩,⟨5,7,[3,4]⟩,⟨6,9,[1,2,5]⟩,⟨7,11,[1,3,6]⟩],[6,7])
-- 8. Which integer lengths are possible?
def question8 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,3,[1,2]⟩,⟨4,5,[1,3]⟩,⟨5,7,[3,4]⟩,⟨6,9,[5]⟩,⟨7,11,[6]⟩,⟨8,13,[3,4,5,7]⟩],[7,8])
-- 9. An angle and an area in a rhombus
def question9 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1]⟩,⟨4,7,[2,3]⟩,⟨5,9,[2,3]⟩,⟨6,11,[1,5]⟩],[4,6])
-- 10. An angle bisector meets a parallel line
def question10 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,3,[1,2]⟩,⟨4,5,[2,3]⟩,⟨5,7,[3,4]⟩,⟨6,9,[3,4]⟩],[5,6])
-- 11. A strip inside a parallelogram
def question11 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1]⟩,⟨4,7,[2,3]⟩,⟨5,9,[1,4]⟩,⟨6,11,[3,4,5]⟩],[4,6])
-- 12. From two tangents to an inscribed angle
def question12 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,3,[1]⟩,⟨4,5,[1,3]⟩,⟨5,7,[1]⟩,⟨6,9,[2,5]⟩,⟨7,11,[2,6]⟩],[4,7])
-- 13. From part of one side to the perimeter
def question13 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,3,[1]⟩,⟨4,5,[2,3]⟩,⟨5,7,[2,4]⟩,⟨6,9,[3,5]⟩,⟨7,11,[5,6]⟩,⟨8,13,[1,2,6]⟩],[7,8])
-- 14. Areas around the intersection of two diagonals
def question14 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,3,[1]⟩,⟨4,5,[3]⟩,⟨5,7,[1,4]⟩,⟨6,9,[2,4,5]⟩,⟨7,11,[5,6]⟩,⟨8,13,[4,5,6,7]⟩],[6,7,8])
-- 15. Between a median and an altitude
def question15 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,3,[1,2]⟩,⟨4,5,[1,2,3]⟩,⟨5,7,[1,2]⟩,⟨6,9,[2,4,5]⟩,⟨7,11,[2,6]⟩,⟨8,13,[6,7]⟩],[6,8])
-- 16. Three measurements of a parallelogram
def question16 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[2]⟩,⟨4,7,[3]⟩,⟨5,9,[1,4]⟩,⟨6,11,[1,5]⟩],[4,6])
-- 17. How far apart are the chords?
def question17 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[]⟩,⟨3,5,[1,2]⟩,⟨4,7,[1,2,3]⟩,⟨5,9,[2,3,4]⟩,⟨6,11,[1,2,3,5]⟩,⟨7,13,[1,2,3,5]⟩,⟨8,15,[1,5,6,7]⟩],[6,7,8])
-- 18. Folding a rectangle
def question18 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[]⟩,⟨3,5,[1]⟩,⟨4,7,[1,2,3]⟩,⟨5,9,[4]⟩,⟨6,11,[1]⟩,⟨7,13,[2,6]⟩,⟨8,15,[6,7]⟩,⟨9,17,[]⟩,⟨10,19,[1,6,8,9]⟩,⟨11,21,[5,10]⟩,⟨12,23,[9,10,11]⟩],[5,12])
-- 19. Two perpendiculars from an angle bisector
def question19 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[]⟩,⟨3,5,[1,2]⟩,⟨4,7,[]⟩,⟨5,9,[1,3,4]⟩,⟨6,11,[5]⟩,⟨7,11,[5]⟩,⟨8,13,[6,7]⟩,⟨9,15,[8]⟩],[5,6,9])
-- 20. Reconstructing the bases of a trapezoid
def question20 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[]⟩,⟨3,5,[1]⟩,⟨4,7,[1,3]⟩,⟨5,9,[1,3]⟩,⟨6,11,[2,4,5]⟩,⟨7,13,[2,3,6]⟩,⟨8,15,[7]⟩],[6,8])
-- 21. Chords meeting at right angles
def question21 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[]⟩,⟨3,5,[]⟩,⟨4,7,[2,3]⟩,⟨5,9,[1,4]⟩,⟨6,11,[1,5]⟩,⟨7,13,[1,2,6]⟩],[4,6,7])
-- 22. How long can a median be?
def question22 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[]⟩,⟨3,5,[2]⟩,⟨4,7,[1,2,3]⟩,⟨5,9,[3]⟩,⟨6,11,[1,4,5]⟩,⟨7,13,[2,5]⟩,⟨8,15,[6,7]⟩],[6,8])
-- 23. Angle bisectors meeting on the opposite side
def question23 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[2]⟩,⟨4,7,[1]⟩,⟨5,9,[4]⟩,⟨6,7,[1]⟩,⟨7,12,[6]⟩,⟨8,14,[1,5,7]⟩,⟨9,16,[1,5,8]⟩],[3,8,9])
-- 24. Two lengths on a hypotenuse
def question24 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1]⟩,⟨4,7,[1]⟩,⟨5,9,[3,4]⟩,⟨6,11,[1,2,5]⟩,⟨7,13,[6]⟩,⟨8,15,[7]⟩,⟨9,17,[5,8]⟩],[5,8,9])
-- 25. Finding an angle bisector from areas
def question25 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1,2]⟩,⟨4,7,[3]⟩,⟨5,9,[1]⟩,⟨6,11,[3,5]⟩,⟨7,13,[6]⟩],[4,7])
-- 26. A vertex inside a square
def question26 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1]⟩,⟨4,7,[2,3]⟩,⟨5,9,[4]⟩,⟨6,11,[2,3]⟩,⟨7,13,[1,6]⟩,⟨8,15,[5,7]⟩],[5,7,8])
-- 27. The slope of a trapezoid's diagonal
def question27 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[]⟩,⟨3,5,[1,2]⟩,⟨4,7,[1,2,3]⟩,⟨5,9,[1,3,4]⟩,⟨6,11,[1,3,5]⟩,⟨7,13,[1,6]⟩,⟨8,15,[3,5]⟩,⟨9,17,[2,6,8]⟩],[7,9])
-- 28. A tangent at the end of a diameter
def question28 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,3,[1]⟩,⟨4,5,[1]⟩,⟨5,7,[1]⟩,⟨6,9,[3,4,5]⟩,⟨7,11,[6]⟩,⟨8,13,[7]⟩,⟨9,15,[2,8]⟩,⟨10,17,[2,3,9]⟩],[8,10])
-- 29. On which side of the bisector is the obtuse angle?
def question29 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1,2]⟩,⟨4,7,[1]⟩,⟨5,9,[1]⟩,⟨6,11,[4,5]⟩,⟨7,13,[]⟩,⟨8,15,[6,7]⟩],[3,8])
-- 30. The common chord of two circles
def question30 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[2]⟩,⟨4,7,[1,3]⟩,⟨5,9,[1,4]⟩,⟨6,11,[1,4,5]⟩,⟨7,13,[6]⟩,⟨8,15,[1,3,7]⟩,⟨9,17,[3,8]⟩],[2,9])
-- 31. Which inscribed square is larger?
def question31 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1,2]⟩,⟨4,7,[3]⟩,⟨5,9,[1]⟩,⟨6,11,[5]⟩,⟨7,13,[5]⟩,⟨8,15,[7]⟩,⟨9,17,[5,6,7,8]⟩,⟨10,19,[9]⟩,⟨11,21,[4,10]⟩],[4,10,11])
-- 32. Can the kite be inscribed in a circle?
def question32 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1,2]⟩,⟨4,7,[3]⟩,⟨5,9,[1]⟩,⟨6,11,[5]⟩,⟨7,13,[1,4]⟩,⟨8,15,[6,7]⟩],[4,8])
-- 33. A belt around two wheels
def question33 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1]⟩,⟨4,7,[3]⟩,⟨5,9,[1,3,4]⟩,⟨6,11,[2,3,4,5]⟩,⟨7,13,[1,3,6]⟩],[6,7])
-- 34. Does an area ratio determine a midpoint?
def question34 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1]⟩,⟨4,7,[2,3]⟩,⟨5,9,[4]⟩,⟨6,11,[]⟩,⟨7,13,[6]⟩,⟨8,15,[7]⟩,⟨9,17,[6,8]⟩],[5,9])
-- 35. Finding a chord across the circle
def question35 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,1,[]⟩,⟨3,3,[1]⟩,⟨4,5,[1,3]⟩,⟨5,7,[4]⟩,⟨6,9,[1,2]⟩,⟨7,11,[2]⟩,⟨8,13,[1,6,7]⟩,⟨9,15,[1,2]⟩,⟨10,17,[7,8,9]⟩],[5,10])
-- 36. A square made from midpoints
def question36 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[]⟩,⟨3,5,[1]⟩,⟨4,7,[1]⟩,⟨5,9,[2,3,4]⟩,⟨6,11,[5]⟩,⟨7,13,[]⟩,⟨8,15,[7]⟩,⟨9,17,[6,7,8]⟩],[6,9])
-- 37. A double angle reveals similar triangles
def question37 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[2]⟩,⟨4,7,[1,2]⟩,⟨5,9,[4]⟩,⟨6,11,[5]⟩,⟨7,1,[]⟩,⟨8,13,[6,7]⟩,⟨9,15,[3,7,8]⟩],[3,6,9])
-- 38. Rectangles with equal diagonals
def question38 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1]⟩,⟨4,7,[2,3]⟩,⟨5,9,[4]⟩,⟨6,11,[]⟩,⟨7,13,[4,6]⟩],[5,7])
-- 39. Crossed ladders between two walls
def question39 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[]⟩,⟨3,5,[1,2]⟩,⟨4,7,[1,3]⟩,⟨5,9,[2,4]⟩,⟨6,11,[1,5]⟩,⟨7,13,[6]⟩,⟨8,15,[6,7]⟩],[7,8])
-- 40. A diameter from a trapezoid's bases
def question40 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[]⟩,⟨3,5,[1,2]⟩,⟨4,7,[2]⟩,⟨5,9,[1]⟩,⟨6,11,[4,5]⟩,⟨7,13,[3,6]⟩,⟨8,3,[]⟩,⟨9,15,[7,8]⟩],[7,9])
-- 41. Four measurements from one point
def question41 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1,2]⟩,⟨4,7,[2]⟩,⟨5,9,[3]⟩,⟨6,11,[3,4,5]⟩,⟨7,13,[]⟩,⟨8,15,[6,7]⟩],[6,8])
-- 42. What stays fixed as a point moves?
def question42 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1,2]⟩,⟨4,7,[1,3]⟩,⟨5,9,[1,2]⟩,⟨6,11,[4,5]⟩,⟨7,13,[]⟩,⟨8,15,[6,7]⟩],[6,8])
-- 43. The third median
def question43 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1,2]⟩,⟨4,7,[2,3]⟩,⟨5,1,[]⟩,⟨6,9,[1,5]⟩,⟨7,11,[4,6]⟩,⟨8,13,[1,5]⟩,⟨9,15,[2]⟩,⟨10,17,[8,9]⟩],[4,7,10])
-- 44. Three distances from a point on the circle
def question44 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1]⟩,⟨4,7,[1,2]⟩,⟨5,9,[1,2,4]⟩,⟨6,11,[1,2]⟩,⟨7,13,[5,6]⟩,⟨8,15,[1,2,3,7]⟩],[3,7,8])
-- 45. Two triangles from the same measurements
def question45 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1,2]⟩,⟨4,7,[1,2,3]⟩,⟨5,9,[1,2,3,4]⟩,⟨6,11,[3,5]⟩,⟨7,13,[2,5]⟩],[5,6,7])
-- 46. Where should the station go?
def question46 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[2]⟩,⟨4,7,[1,2,3]⟩,⟨5,9,[1,2]⟩,⟨6,11,[3,4,5]⟩,⟨7,13,[1,2,4]⟩,⟨8,15,[1,7]⟩],[4,6,8])
-- 47. Two triangles built outward
def question47 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1,2]⟩,⟨4,7,[2,3]⟩,⟨5,9,[4]⟩,⟨6,11,[1,2]⟩,⟨7,13,[6]⟩],[5,7])
-- 48. A moving tangent and a fixed perimeter
def question48 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[1]⟩,⟨4,7,[2,3]⟩,⟨5,1,[]⟩,⟨6,9,[1,5]⟩,⟨7,11,[5,6]⟩,⟨8,13,[5,6,7]⟩,⟨9,15,[4,8]⟩],[4,9])
-- 49. Fencing a plot into two equal areas
def question49 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[1]⟩,⟨3,5,[2]⟩,⟨4,7,[3]⟩,⟨5,9,[2,4]⟩,⟨6,11,[2,3,4,5]⟩,⟨7,13,[1]⟩,⟨8,15,[1,7]⟩,⟨9,17,[5,8]⟩],[3,5,6,9])
-- 50. Two openings under the same arch
def question50 : List Rule × List Nat := ([⟨1,1,[]⟩,⟨2,3,[]⟩,⟨3,5,[1]⟩,⟨4,7,[1,3]⟩,⟨5,9,[2,3,4]⟩,⟨6,11,[5]⟩,⟨7,13,[5,6]⟩,⟨8,15,[5,6,7]⟩,⟨9,17,[5]⟩,⟨10,19,[5,9]⟩,⟨11,21,[5,9,10]⟩],[4,8,11])
end MixedGeometry
