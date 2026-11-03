import xml.etree.ElementTree as ET

# Test shape=cube and other shapes in drawio
test_shapes = '''
<mxfile host="app.diagrams.net">
  <diagram id="test" name="test">
    <mxGraphModel dx="1000" dy="1000" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="827" pageHeight="1169" background="#ffffff">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />
        <mxCell id="n1" value="&amp;laquo;device&amp;raquo;&lt;br&gt;&lt;b&gt;Client Device&lt;/b&gt;" style="shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.05;darkOpacity2=0.1;size=20;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;" vertex="1" parent="1">
          <mxGeometry x="100" y="100" width="220" height="200" as="geometry" />
        </mxCell>
        <mxCell id="a1" value="&amp;laquo;artifact&amp;raquo;&lt;br&gt;&lt;b&gt;Web Browser&lt;/b&gt;" style="shape=cube;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;darkOpacity=0.05;darkOpacity2=0.1;size=15;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;" vertex="1" parent="n1">
          <mxGeometry x="25" y="65" width="165" height="110" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
'''

ET.fromstring(test_shapes)
print("Valid XML for shape=cube!")

