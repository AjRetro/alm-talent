import xml.etree.ElementTree as ET

# Let's inspect drawio edge markers
markers_test = '''
<mxfile host="app.diagrams.net">
  <diagram id="test" name="test">
    <mxGraphModel dx="1000" dy="1000" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="827" pageHeight="1169" background="#ffffff">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />
        <mxCell id="c1" value="&lt;b&gt;&amp;laquo;component&amp;raquo;&lt;/b&gt;&lt;br&gt;Presentation Component" style="shape=component;whiteSpace=wrap;html=1;rounded=0;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1;" vertex="1" parent="1">
          <mxGeometry x="100" y="200" width="180" height="100" as="geometry" />
        </mxCell>
        <mxCell id="c2" value="&lt;b&gt;&amp;laquo;component&amp;raquo;&lt;/b&gt;&lt;br&gt;Business Logic Component" style="shape=component;whiteSpace=wrap;html=1;rounded=0;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1;" vertex="1" parent="1">
          <mxGeometry x="400" y="200" width="180" height="100" as="geometry" />
        </mxCell>
        <mxCell id="c3" value="&lt;b&gt;&amp;laquo;component&amp;raquo;&lt;/b&gt;&lt;br&gt;Persistence Component" style="shape=component;whiteSpace=wrap;html=1;rounded=0;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1;" vertex="1" parent="1">
          <mxGeometry x="700" y="200" width="180" height="100" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
'''

ET.fromstring(markers_test)
print("Valid XML for component shape!")

