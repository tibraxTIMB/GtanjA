import unittest
from radio_factory_adapter_322 import build_request, FIELDS, ENDPOINT
class AdapterTests(unittest.TestCase):
    def setUp(self):
        self.api={"named_endpoints":{ENDPOINT:{"parameters":[{"parameter_name":k,"label":l,"component":c,"parameter_has_default":True,"type":{}} for k,(l,c,_) in FIELDS.items()],"returns":[{"component":"Audio","label":"🎵 Generated Music (Sample 1)"}]}}}
        self.brief={"lyrics":"[Vers 1]\nÅ, Tanja!"}
        self.station={"caption":"Nynorsk vokal","bpm":108}
        self.order={"paid":False,"attempts":1,"duration_seconds":150}
    def test_request(self):
        n,v=build_request(self.api,self.brief,self.station,self.order)
        self.assertEqual(n,ENDPOINT)
        self.assertEqual(v["param_5"],self.brief["lyrics"])
        self.assertEqual(v["param_9"],"no")
        self.assertEqual(v["param_16"],1)
        self.assertEqual(v["param_15"],150)
        self.assertFalse(v["param_38"])
    def test_drift(self):
        self.api["named_endpoints"][ENDPOINT]["parameters"][0]["label"]="different"
        with self.assertRaises(RuntimeError):build_request(self.api,self.brief,self.station,self.order)
    def test_paid(self):
        self.order["paid"]=True
        with self.assertRaises(ValueError):build_request(self.api,self.brief,self.station,self.order)
    def test_required(self):
        self.api["named_endpoints"][ENDPOINT]["parameters"].append({"parameter_name":"unrecognized","parameter_has_default":False})
        with self.assertRaises(RuntimeError):build_request(self.api,self.brief,self.station,self.order)
if __name__=="__main__":unittest.main()
